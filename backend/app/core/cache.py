
from dataclasses import dataclass
from .mapping import decompose_address


@dataclass
class CacheLine:
    valid: bool = False
    tag: int = 0
    block_number: int = 0
    last_used: int = 0
    inserted_at: int = 0


class Cache:
    def __init__(
        self,
        cache_size=1024,
        block_size=32,
        associativity=1,
        replacement_policy="LRU",
        name="L1"
    ):
        if (
            not isinstance(cache_size, int)
            or isinstance(cache_size, bool)
            or not isinstance(block_size, int)
            or isinstance(block_size, bool)
            or not isinstance(associativity, int)
            or isinstance(associativity, bool)
        ):
            raise ValueError("Cache dimensions and associativity must be integers.")

        if cache_size <= 0 or block_size <= 0:
            raise ValueError("Cache dimensions must be positive.")

        if (
            not isinstance(replacement_policy, str)
            or replacement_policy.upper() not in ("LRU", "FIFO", "LIFO")
        ):
            raise ValueError("Policy must be LRU, FIFO, or LIFO.")

        self.cache_size = cache_size
        self.block_size = block_size
        self.associativity = associativity
        self.replacement_policy = replacement_policy.upper()
        self.name = name

        self.total_lines = cache_size // block_size

        if self.total_lines == 0:
            raise ValueError("Cache size must be at least one block.")

        if cache_size % block_size != 0:
            raise ValueError("Cache size must be divisible by block size.")

        if associativity <= 0 or self.total_lines % associativity != 0:
            raise ValueError("Invalid associativity.")

        self.number_of_sets = self.total_lines // associativity

        if (
            block_size & (block_size - 1)
            or self.number_of_sets & (self.number_of_sets - 1)
        ):
            raise ValueError(
                "Block size and number of sets must be powers of two."
            )

        self.sets = [
            [CacheLine() for _ in range(associativity)]
            for _ in range(self.number_of_sets)
        ]

        self.clock = 0
        self.hits = 0
        self.misses = 0

    def access(self, address):
        self.clock += 1

        details = decompose_address(
            address,
            self.cache_size,
            self.block_size,
            self.associativity
        )

        set_index = details["index"]
        tag = details["tag"]
        block_number = details["block_number"]

        cache_set = self.sets[set_index]

        # Check whether the requested block exists.
        for line in cache_set:
            if line.valid and line.tag == tag:
                self.hits += 1
                line.last_used = self.clock

                return {
                    **details,
                    "cache": self.name,
                    "result": "HIT",
                    "evicted_block": None
                }

        # Cache miss.
        self.misses += 1

        # Find an empty cache line first.
        target = next(
            (line for line in cache_set if not line.valid),
            None
        )

        evicted_block = None

        # If full, apply the replacement policy.
        if target is None:
            if self.replacement_policy == "LRU":
                target = min(cache_set, key=lambda line: line.last_used)
            elif self.replacement_policy == "FIFO":
                target = min(cache_set, key=lambda line: line.inserted_at)
            else:
                target = max(cache_set, key=lambda line: line.inserted_at)

            evicted_block = target.block_number

        target.valid = True
        target.tag = tag
        target.block_number = block_number
        target.last_used = self.clock
        target.inserted_at = self.clock

        return {
            **details,
            "cache": self.name,
            "result": "MISS",
            "evicted_block": evicted_block
        }

    def get_statistics(self):
        total = self.hits + self.misses

        return {
            "cache": self.name,
            "total_accesses": total,
            "hits": self.hits,
            "misses": self.misses,
            "hit_ratio": round(self.hits / total, 4) if total else 0,
            "miss_ratio": round(self.misses / total, 4) if total else 0
        }

    def get_state(self):
        return [
            {
                "set": set_index,
                "way": way_index,
                "valid": line.valid,
                "tag": line.tag,
                "block_number": line.block_number
            }
            for set_index, cache_set in enumerate(self.sets)
            for way_index, line in enumerate(cache_set)
        ]

    def reset(self):
        self.sets = [
            [CacheLine() for _ in range(self.associativity)]
            for _ in range(self.number_of_sets)
        ]

        self.clock = 0
        self.hits = 0
        self.misses = 0
