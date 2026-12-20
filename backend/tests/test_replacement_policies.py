import unittest

from app.core.cache import Cache


class ReplacementPolicyTests(unittest.TestCase):
    def make_cache(self, policy):
        return Cache(
            cache_size=64,
            block_size=32,
            associativity=2,
            replacement_policy=policy,
        )

    def test_fifo_evicts_oldest_inserted_block(self):
        cache = self.make_cache("FIFO")

        cache.access(0)
        cache.access(32)
        cache.access(32)
        result = cache.access(64)

        self.assertEqual(result["evicted_block"], 0)

    def test_lifo_evicts_most_recently_inserted_block(self):
        cache = self.make_cache("LIFO")

        cache.access(0)
        cache.access(32)
        cache.access(32)
        result = cache.access(64)

        self.assertEqual(result["evicted_block"], 1)

    def test_invalid_policy_is_rejected(self):
        with self.assertRaises(ValueError):
            self.make_cache("RANDOM")

    def test_cache_size_smaller_than_block_is_rejected(self):
        with self.assertRaises(ValueError):
            Cache(
                cache_size=16,
                block_size=32,
                associativity=1,
                replacement_policy="LRU",
            )

    def test_non_power_of_two_mapping_is_rejected(self):
        with self.assertRaises(ValueError):
            Cache(
                cache_size=96,
                block_size=32,
                associativity=2,
                replacement_policy="LRU",
            )

    def test_address_out_of_range_is_rejected(self):
        cache = self.make_cache("LRU")

        with self.assertRaises(ValueError):
            cache.access(2 ** 32)


if __name__ == "__main__":
    unittest.main()
