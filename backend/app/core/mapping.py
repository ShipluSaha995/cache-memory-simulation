
ADDRESS_BITS = 32
ADDRESS_LIMIT = 1 << ADDRESS_BITS


def decompose_address(
    address,
    cache_size,
    block_size,
    associativity
):
    if not isinstance(address, int) or isinstance(address, bool):
        raise ValueError("Address must be an integer.")

    if address < 0 or address >= ADDRESS_LIMIT:
        raise ValueError("Address must be between 0 and 2^32 - 1.")

    if cache_size <= 0 or block_size <= 0:
        raise ValueError("Cache dimensions must be positive.")

    if associativity <= 0:
        raise ValueError("Associativity must be positive.")

    if cache_size % block_size != 0:
        raise ValueError("Cache size must be divisible by block size.")

    total_lines = cache_size // block_size

    if total_lines % associativity != 0:
        raise ValueError("Invalid associativity.")

    number_of_sets = total_lines // associativity

    if (
        block_size & (block_size - 1)
        or number_of_sets & (number_of_sets - 1)
    ):
        raise ValueError(
            "Block size and number of sets must be powers of two."
        )

    offset_bits = block_size.bit_length() - 1
    index_bits = number_of_sets.bit_length() - 1
    tag_bits = ADDRESS_BITS - index_bits - offset_bits

    if tag_bits < 0:
        raise ValueError("Invalid cache configuration.")

    block_number = address // block_size
    offset = address % block_size
    index = block_number % number_of_sets
    tag = block_number // number_of_sets

    binary_address = format(address, f"0{ADDRESS_BITS}b")

    return {
        "address": address,
        "binary_address": binary_address,
        "tag": tag,
        "index": index,
        "offset": offset,
        "block_number": block_number,
        "tag_bits": tag_bits,
        "index_bits": index_bits,
        "offset_bits": offset_bits
    }
