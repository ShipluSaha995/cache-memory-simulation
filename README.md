# Cache Memory Simulator

An interactive cache memory simulator built with Python, FastAPI, HTML, CSS, and JavaScript. It demonstrates memory address decomposition, cache mapping, cache hits and misses, replacement policies, cache state, and performance metrics.

**Live deployment:** https://cache-memory-simulation.onrender.com/ui

## Features

- Configurable cache size, block size, associativity, hit time, and memory penalty.
- Direct-mapped and set-associative cache simulation.
- LRU, FIFO, and LIFO replacement policies.
- 32-bit memory address decomposition into tag, set index, block number, and offset.
- Access trace with hit/miss status and evicted block details.
- Live cache state visualization for sets and ways.
- Hit ratio, miss ratio, and average memory access time (AMAT).
- Reset support and input validation.
- Responsive desktop and mobile interface.
- REST API for creating simulations and running memory traces.

## Replacement Policies

| Policy | Eviction rule |
|---|---|
| LRU | Evicts the least recently accessed block. |
| FIFO | Evicts the oldest inserted block. |
| LIFO | Evicts the most recently inserted block. |

Each cache set is managed independently. FIFO insertion timestamps do not change on cache hits, while LRU updates the last-use timestamp on every hit.

## How It Works

A memory address is mapped using:

```text
Block Number = Address / Block Size
Set Index = Block Number % Number of Sets
Tag = Block Number / Number of Sets
Offset = Address % Block Size
```

The address is visualized as:

```text
+----------------------+----------------+----------------+
|          Tag         |      Index     |     Offset     |
+----------------------+----------------+----------------+
```

When a requested block is in the cache, the access is a hit. Otherwise, it is a miss. On a miss, an empty line is used first. If the set is full, the selected replacement policy chooses the line to evict.

## Performance Metrics

- **Total accesses:** Number of memory requests processed.
- **Hits:** Requests found in cache.
- **Misses:** Requests not found in cache.
- **Hit ratio:** Hits / Total accesses.
- **Miss ratio:** Misses / Total accesses.
- **AMAT:** `hit_time + (miss_ratio * memory_penalty)`.

## Project Structure

```text
backend/
  app/
    api/routes.py
    core/cache.py
    core/mapping.py
    core/simulator.py
    core/replacement.py
    models/schemas.py
    main.py
  tests/
frontend/
  index.html
  css/style.css
  js/app.js
```

## Run Locally

### Requirements

- Python 3.10 or newer
- A virtual environment is recommended

### Installation

```bash
cd backend
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt
```

### Start the Server

From the `backend` directory:

```bash
uvicorn app.main:app --reload
```

Open:

- UI: http://127.0.0.1:8000/ui/
- API documentation: http://127.0.0.1:8000/docs
- Health check: http://127.0.0.1:8000/health

## Run Tests

From the `backend` directory:

```bash
python -m unittest discover -s tests -v
```

## Using the Simulator

1. Configure cache size and block size.
2. Choose direct-mapped or set-associative behavior.
3. Select LRU, FIFO, or LIFO.
4. Set hit time and memory penalty.
5. Create the simulation.
6. Enter decimal memory addresses separated by commas or whitespace.
7. Run the trace and inspect the access results, address decomposition, cache state, and performance metrics.

## Validation Rules

- Cache size, block size, and associativity must be positive integers.
- Cache size must be divisible by block size.
- Cache size must contain at least one block.
- Associativity must divide the total number of lines.
- Block size and number of sets must be powers of two.
- Memory addresses must be integers from `0` to `4294967295`.
- Hit time and memory penalty must be positive.

## REST API

### Create a Simulation

```http
POST /api/simulation/create
```

```json
{
  "cache_size": 128,
  "block_size": 16,
  "associativity": 2,
  "replacement_policy": "LRU",
  "hit_time": 1,
  "memory_penalty": 100
}
```

### Run a Trace

```http
POST /api/simulation/{session_id}/run
```

```json
{
  "addresses": [0, 16, 0, 32, 16, 48]
}
```

### Other Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/simulation/{session_id}/access` | Process one memory address |
| GET | `/api/simulation/{session_id}/state` | Read cache state and statistics |
| POST | `/api/simulation/{session_id}/reset` | Reset the simulation |
| GET | `/health` | Check service status |

Interactive API documentation is available at `/docs`.

## Deployment

The application is deployed on Render and serves both the FastAPI backend and the frontend static files.

```text
/      -> Frontend redirect
/ui/   -> Web interface
/api/  -> REST API
/docs  -> Swagger API documentation
```

On deployment, install dependencies from `backend/requirements.txt` and start Uvicorn with:

```bash
cd backend
uvicorn app.main:app --host 0.0.0.0 --port $PORT
```

## Mobile Support

The interface includes:

- A compact fixed bottom navigation bar.
- Responsive configuration and statistics grids.
- Touch-friendly controls and button sizes.
- Horizontal access-trace support.
- Stacked address-decomposition cards on narrow screens.
