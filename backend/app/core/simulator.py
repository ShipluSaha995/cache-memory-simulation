
from .cache import Cache


class Simulator:
    def __init__(
        self,
        cache_size=1024,
        block_size=32,
        associativity=1,
        replacement_policy="LRU",
        hit_time=1,
        memory_penalty=100
    ):
        if hit_time <= 0 or memory_penalty <= 0:
            raise ValueError("Timing values must be positive.")

        self.cache = Cache(
            cache_size=cache_size,
            block_size=block_size,
            associativity=associativity,
            replacement_policy=replacement_policy,
            name="L1"
        )

        self.hit_time = hit_time
        self.memory_penalty = memory_penalty
        self.trace = []

    def access(self, address):
        result = self.cache.access(address)

        entry = {
            "step": len(self.trace) + 1,
            **result
        }

        self.trace.append(entry)

        return entry

    def run(self, addresses):
        results = []

        for address in addresses:
            results.append(self.access(address))

        return {
            "results": results,
            "statistics": self.get_report()
        }

    def get_report(self):
        statistics = self.cache.get_statistics()

        miss_ratio = statistics["miss_ratio"]

        amat = self.hit_time + (
            miss_ratio * self.memory_penalty
        )

        return {
            **statistics,
            "hit_time": self.hit_time,
            "memory_penalty": self.memory_penalty,
            "amat": round(amat, 4),
            "trace": self.trace
        }

    def get_cache_state(self):
        return self.cache.get_state()

    def reset(self):
        self.cache.reset()
        self.trace = []
