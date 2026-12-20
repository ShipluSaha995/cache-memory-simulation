# Cache Memory Simulator

An interactive Cache Memory Simulator built with **Python, FastAPI, HTML, CSS, and JavaScript**. This project demonstrates how cache memory works in a computer system by simulating memory access, cache hits and misses, cache replacement policies, address mapping, and cache performance.

The simulator allows users to configure cache parameters, execute memory access operations, observe cache state changes, and analyze performance using hit ratio, miss ratio, and Average Memory Access Time (AMAT).

---

## Table of Contents

1. [Project Overview](#project-overview)
2. [Project Objectives](#project-objectives)
3. [Key Features](#key-features)
4. [Technologies Used](#technologies-used)
5. [How Cache Memory Works](#how-cache-memory-works)
6. [Cache Mapping and Address Decomposition](#cache-mapping-and-address-decomposition)
7. [Cache Replacement Policies](#cache-replacement-policies)
8. [Performance Metrics](#performance-metrics)
9. [Project Architecture](#project-architecture)
10. [Installation and Setup](#installation-and-setup)
11. [Running the Project](#running-the-project)
12. [Using the Simulator](#using-the-simulator)
13. [API Documentation](#api-documentation)
14. [Example Simulation](#example-simulation)
15. [Validation and Error Handling](#validation-and-error-handling)
16. [Limitations](#limitations)
17. [Future Improvements](#future-improvements)
18. [Contributors](#contributors)
19. [License](#license)

---

## Project Overview

Cache memory is a small and high-speed memory located between the CPU and main memory (RAM). It stores frequently accessed data and instructions so that the processor can retrieve them faster.

Accessing data from cache is significantly faster than accessing data from main memory. Therefore, cache memory helps improve overall system performance.

This project provides a visual and interactive way to understand cache memory operations.

Users can:

- Configure cache memory parameters.
- Select cache associativity.
- Choose a cache replacement policy.
- Enter memory addresses manually.
- Execute multiple memory accesses.
- Observe cache hits and misses.
- Monitor cache memory state.
- Analyze cache performance statistics.
- Calculate Average Memory Access Time (AMAT).

The main purpose of this project is to make the internal working of cache memory easier to understand through simulation.

---

## Project Objectives

The primary objectives are:

- Understand the fundamental concepts of cache memory.
- Simulate the interaction between CPU memory requests and cache memory.
- Implement cache mapping and address decomposition.
- Understand direct-mapped and set-associative cache organizations.
- Implement LRU and FIFO replacement policies.
- Identify cache hits and cache misses.
- Analyze cache performance using statistical metrics.
- Provide an interactive graphical interface for observing cache operations.

---

## Key Features

### 1. Configurable Cache Memory

Users can configure the cache memory according to their requirements.

Available configuration parameters:

| Parameter | Description |
|---|---|
| Cache Size | Total capacity of the cache in bytes |
| Block Size | Size of each cache block in bytes |
| Associativity | Number of cache blocks per set |
| Replacement Policy | LRU or FIFO |
| Hit Time | Time required for a cache hit |
| Memory Penalty | Additional time required for a cache miss |

### 2. Multiple Cache Organizations

The simulator supports different cache organizations through the associativity parameter.

- **Direct Mapped Cache:** Each memory block maps to exactly one cache line.
- **Set-Associative Cache:** Each memory block maps to one set and can occupy any available way in that set.

### 3. Cache Replacement Policies

Two replacement policies are implemented:

- Least Recently Used (LRU)
- First In First Out (FIFO)

These policies determine which cache block should be removed when a cache set is full.

### 4. Memory Address Decomposition

The simulator decomposes memory addresses into:

- Tag
- Index
- Offset

It also calculates the corresponding block number and the number of bits used for each address field.

### 5. Memory Access Simulation

Users can enter memory addresses and execute memory access operations.

For each access, the simulator determines:

- Whether the requested block is already in the cache.
- Whether the operation is a cache hit or cache miss.
- Which cache set is accessed.
- Whether an existing cache block needs to be replaced.
- Which block was evicted, if any.

### 6. Cache State Visualization

The simulator provides a cache state view that helps users understand how cache contents change after memory accesses.

Users can observe:

- Cache sets.
- Cache ways.
- Valid bits.
- Memory block numbers.
- Cache tags.

### 7. Performance Analysis

The simulator calculates important cache performance metrics:

- Total memory accesses.
- Cache hits.
- Cache misses.
- Hit ratio.
- Miss ratio.
- Average Memory Access Time (AMAT).

### 8. Simulation Reset

Users can reset the simulation to clear the cache contents, access history, and performance statistics.

---

## Technologies Used

### Backend

| Technology | Purpose |
|---|---|
| Python | Core simulation logic |
| FastAPI | Backend REST API |
| Pydantic | Request validation |
| Uvicorn | ASGI server |

### Frontend

| Technology | Purpose |
|---|---|
| HTML5 | Web page structure |
| CSS3 | Interface styling |
| JavaScript | Frontend interaction and API communication |

### Development Tools

- Visual Studio Code
- Git
- GitHub
- Python Virtual Environment

---

## How Cache Memory Works

When the CPU requests data from memory, the cache controller checks whether the requested memory block is already stored in the cache.

There are two possible situations.

### Cache Hit

A cache hit occurs when the requested memory block is found in the cache.

The CPU can retrieve the required data from the cache without accessing main memory.

### Cache Miss

A cache miss occurs when the requested memory block is not found in the cache.

The required block must be fetched from main memory and loaded into the cache.

If the appropriate cache set is full, an existing block must be replaced according to the selected replacement policy.

### Basic Cache Access Flow

```text
          CPU Requests Data
                  |
                  v
           Memory Address
                  |
                  v
          Check Cache Memory
                  |
           +------+------+
           |             |
           v             v
       Cache Hit     Cache Miss
           |             |
           v             v
       Read Data     Access Main Memory
           |             |
           |             v
           |        Load Cache Block
           |             |
           |             v
           |       Update Cache State
           |             |
           +------+------+
                  |
                  v
             Update Statistics
                  |
                  v
             Display Result
```

---

## Cache Mapping and Address Decomposition

Cache mapping determines where a particular main memory block can be stored in cache memory.

This project uses set-based cache mapping.

A memory address is divided into three major fields:

```text
+----------------------+----------------+----------------+
|         Tag          |      Index     |     Offset     |
+----------------------+----------------+----------------+
```

### 1. Tag

The tag identifies which memory block is currently stored in a particular cache location.

### 2. Index

The index identifies the cache set where the requested memory block should be searched.

### 3. Offset

The offset identifies the required byte within a cache block.

### Address Decomposition Formulas

Let:

- C = Total cache size in bytes
- B = Block size in bytes
- A = Associativity
- N = Number of cache sets

Then:

**Total Cache Lines**

```text
Total Lines = Cache Size / Block Size
```

**Number of Cache Sets**

```text
Number of Sets = Total Lines / Associativity
```

**Offset Bits**

```text
Offset Bits = log2(Block Size)
```

**Index Bits**

```text
Index Bits = log2(Number of Sets)
```

**Tag Bits**

```text
Tag Bits = Address Bits - Index Bits - Offset Bits
```

The simulator uses a 32-bit memory address space.

The address decomposition module calculates the tag, index, offset, block number, binary address, and corresponding bit widths.

---

## Cache Replacement Policies

When a cache set is full and a new memory block needs to be inserted, the simulator must select an existing block for replacement.

This project implements two replacement algorithms.

### 1. Least Recently Used (LRU)

LRU replaces the cache block that has not been accessed for the longest period of time.

**Example:**

Suppose a cache set contains three blocks:

```text
Block A
Block B
Block C
```

If Block A was accessed least recently, it will be replaced when a new block needs to be inserted.

LRU uses recent access history to determine which block should be removed.

### 2. First In First Out (FIFO)

FIFO replaces the cache block that has been present in the cache for the longest period of time.

**Example:**

Suppose blocks entered the cache in this order:

```text
Block A → Block B → Block C
```

When another block needs to be inserted, Block A will be replaced first.

FIFO follows insertion order rather than recent access history.

### Comparison

| Feature | LRU | FIFO |
|---|---|---|
| Full Form | Least Recently Used | First In First Out |
| Replacement Basis | Recent access history | Insertion order |
| Tracks Accesses | Yes | No |
| Main Idea | Replace least recently accessed block | Replace oldest inserted block |

---

## Performance Metrics

The simulator calculates several important performance metrics.

### 1. Total Accesses

The total number of memory access operations performed during the simulation.

```text
Total Accesses = Cache Hits + Cache Misses
```

### 2. Cache Hits

The number of memory requests successfully served by the cache.

### 3. Cache Misses

The number of memory requests that could not be served by the cache.

### 4. Hit Ratio

The percentage of memory accesses that result in cache hits.

```text
Hit Ratio = Cache Hits / Total Accesses
```

### 5. Miss Ratio

The percentage of memory accesses that result in cache misses.

```text
Miss Ratio = Cache Misses / Total Accesses
```

### 6. Average Memory Access Time (AMAT)

AMAT measures the average time required to access memory, considering both cache hits and cache misses.

The simulator uses the following formula:

```text
AMAT = Hit Time + (Miss Ratio × Memory Penalty)
```

Where:

- Hit Time = Time required for a cache hit.
- Miss Ratio = Percentage of accesses resulting in cache misses.
- Memory Penalty = Additional time associated with a cache miss.

A lower AMAT generally indicates better cache performance.

---

## Project Architecture

The project follows a frontend-backend architecture.

```text
                 USER
                   |
                   v
          FRONTEND INTERFACE
             HTML / CSS
             JavaScript
                   |
                   | HTTP Requests
                   v
             FASTAPI BACKEND
                   |
                   v
              API ROUTES
                   |
                   v
             SIMULATOR ENGINE
                   |
             +-----+------+
             |            |
             v            v
          CACHE         MAPPING
          ENGINE        MODULE
             |
             v
       CACHE MEMORY STATE
             |
             v
       PERFORMANCE REPORT
             |
             v
          API RESPONSE
             |
             v
       FRONTEND DISPLAY
```

### Backend Modules

**1. `main.py`**

The main FastAPI application entry point. It is responsible for starting the backend application and configuring the application.

**2. `api/routes.py`**

Defines the API endpoints for:

- Creating a simulation.
- Accessing memory.
- Running multiple memory accesses.
- Retrieving cache state.
- Resetting a simulation.

**3. `core/simulator.py`**

Controls the simulation process.

It manages memory accesses, stores the access trace, and calculates performance statistics.

**4. `core/cache.py`**

Implements the cache memory structure and cache operations.

It handles:

- Cache initialization.
- Cache hits and misses.
- Cache block insertion.
- Cache block replacement.
- Cache state retrieval.
- Statistics collection.
- Cache reset.

**5. `core/mapping.py`**

Handles memory address decomposition.

It calculates:

- Tag.
- Index.
- Offset.
- Block number.
- Binary address.
- Address field bit widths.

**6. `models/schemas.py`**

Defines the Pydantic data models used to validate API requests.

### Frontend Modules

**1. `index.html`**

Provides the structure of the simulator interface.

**2. `css/style.css`**

Controls the visual design, layout, colors, and responsiveness of the interface.

**3. `js/app.js`**

Handles frontend interactions and communication with the backend API.

---

## Project Directory Structure

The main project structure is:

```text
cache-memory-simulation/
│
├── backend/
│   │
│   ├── app/
│   │   ├── api/
│   │   │   └── routes.py
│   │   │
│   │   ├── core/
│   │   │   ├── cache.py
│   │   │   ├── mapping.py
│   │   │   └── simulator.py
│   │   │
│   │   ├── models/
│   │   │   └── schemas.py
│   │   │
│   │   └── main.py
│   │
│   ├── requirements.txt
│   └── venv/
│
├── frontend/
│   ├── index.html
│   │
│   ├── css/
│   │   └── style.css
│   │
│   └── js/
│       └── app.js
│
├── .gitignore
└── README.md
```

The `venv/` directory is generated locally and should not be uploaded to GitHub.

---

## Installation and Setup

Follow these steps to run the project locally.

### Prerequisites

Make sure the following software is installed:

- Python 3.10 or later.
- pip.
- Git.
- A modern web browser.

### Step 1: Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

Navigate into the project directory:

```bash
cd cache-memory-simulation
```

### Step 2: Navigate to the Backend

```bash
cd backend
```

### Step 3: Create a Virtual Environment

```bash
python3 -m venv venv
```

### Step 4: Activate the Virtual Environment

For Linux and macOS:

```bash
source venv/bin/activate
```

For Windows:

```bash
venv\Scripts\activate
```

### Step 5: Install Dependencies

```bash
pip install -r requirements.txt
```

If the requirements file is not available, install the required packages:

```bash
pip install fastapi uvicorn pydantic
```

---

## Running the Project

After installing the dependencies, start the FastAPI backend.

Make sure you are inside the `backend` directory and the virtual environment is activated.

Run:

```bash
uvicorn app.main:app --reload
```

The backend will normally be available at:

```text
http://127.0.0.1:8000
```

Open the simulator interface in your browser:

```text
http://127.0.0.1:8000/ui/
```

If the default port is already in use, run the server on another port:

```bash
uvicorn app.main:app --reload --port 8001
```

Then open:

```text
http://127.0.0.1:8001/ui/
```

---

## Using the Simulator

Follow these steps to perform a cache memory simulation.

### Step 1: Configure Cache Memory

Open the simulator interface and configure:

- Cache Size.
- Block Size.
- Associativity.
- Replacement Policy.
- Hit Time.
- Memory Penalty.

### Step 2: Create the Simulation

Click the **Create Simulation** button.

The backend creates a new simulation session using the selected configuration.

### Step 3: Enter Memory Addresses

Enter one or more memory addresses into the memory access input field.

For example:

```text
0, 16, 32, 0, 16, 48
```

### Step 4: Run the Simulation

Execute the memory access operations.

The simulator processes each address and determines whether it produces a cache hit or cache miss.

### Step 5: Observe Cache State

Inspect the cache memory state to understand how blocks are loaded, stored, and replaced.

### Step 6: Analyze Performance

Review the performance dashboard to observe:

- Total accesses.
- Cache hits.
- Cache misses.
- Hit ratio.
- Miss ratio.
- AMAT.

### Step 7: Reset the Simulation

Click the **Reset** button to clear the current simulation state and start again.

---

## API Documentation

The backend provides REST API endpoints for controlling the cache memory simulation.

Base URL:

```text
http://127.0.0.1:8000/api
```

### 1. Create Simulation

**Endpoint:**

```http
POST /simulation/create
```

Creates a new cache simulation using the provided configuration.

**Example Request:**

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

**Example Response:**

```json
{
    "message": "Simulation created successfully",
    "session_id": "1",
    "configuration": {
        "cache_size": 128,
        "block_size": 16,
        "associativity": 2,
        "replacement_policy": "LRU",
        "hit_time": 1,
        "memory_penalty": 100
    }
}
```

### 2. Access Memory

**Endpoint:**

```http
POST /simulation/{session_id}/access
```

Performs one memory access operation.

**Example Request:**

```json
{
    "address": 16
}
```

Returns the access result and updated performance statistics.

### 3. Run Multiple Memory Accesses

**Endpoint:**

```http
POST /simulation/{session_id}/run
```

Executes multiple memory access operations in sequence.

**Example Request:**

```json
{
    "addresses": [0, 16, 32, 0, 16, 48]
}
```

Returns the individual access results and performance statistics.

### 4. Get Simulation State

**Endpoint:**

```http
GET /simulation/{session_id}/state
```

Returns the current cache memory state and performance statistics.

### 5. Reset Simulation

**Endpoint:**

```http
POST /simulation/{session_id}/reset
```

Resets the cache memory and clears the simulation history.

---

## Example Simulation

Consider the following cache configuration:

| Parameter | Value |
|---|---:|
| Cache Size | 128 bytes |
| Block Size | 16 bytes |
| Associativity | 2-way |
| Replacement Policy | LRU |
| Hit Time | 1 cycle |
| Memory Penalty | 100 cycles |

### Cache Organization

```text
Total Cache Lines = 128 / 16
                  = 8

Number of Sets = 8 / 2
               = 4

Offset Bits = log2(16)
            = 4

Index Bits = log2(4)
           = 2

Tag Bits = 32 - 2 - 4
         = 26
```

### Memory Access Sequence

```text
0, 16, 32, 0, 16, 48
```

### Expected Results

| Step | Address | Result |
|---:|---:|---|
| 1 | 0 | Miss |
| 2 | 16 | Miss |
| 3 | 32 | Miss |
| 4 | 0 | Hit |
| 5 | 16 | Hit |
| 6 | 48 | Miss |

### Performance Calculation

```text
Total Accesses = 6

Cache Hits = 2

Cache Misses = 4
```

**Hit Ratio:**

```text
Hit Ratio = 2 / 6
          = 0.3333
          = 33.33%
```

**Miss Ratio:**

```text
Miss Ratio = 4 / 6
           = 0.6667
           = 66.67%
```

**Average Memory Access Time:**

```text
AMAT = Hit Time + (Miss Ratio × Memory Penalty)

AMAT = 1 + (0.6667 × 100)

AMAT ≈ 67.67 cycles
```

Therefore, the expected performance statistics are:

| Metric | Expected Value |
|---|---:|
| Total Accesses | 6 |
| Cache Hits | 2 |
| Cache Misses | 4 |
| Hit Ratio | 33.33% |
| Miss Ratio | 66.67% |
| AMAT | 67.67 cycles |

---

## Validation and Error Handling

The simulator validates cache configuration and memory access requests.

The following conditions are checked:

- Cache size must be positive.
- Block size must be positive.
- Associativity must be positive.
- Cache size must be divisible by block size.
- Associativity must divide the total number of cache lines.
- Block size must be a power of two.
- Number of cache sets must be a power of two.
- Memory addresses must be nonnegative.
- Memory addresses must fit within the supported 32-bit address space.
- Replacement policy must be either `LRU` or `FIFO`.
- Hit time and memory penalty must be positive.

The API also returns appropriate HTTP errors for invalid requests and missing simulation sessions.

---

## Limitations

The current version has some limitations:

- The simulator uses a simplified cache memory model.
- It models one cache level rather than a complete multi-level cache hierarchy.
- Simulation sessions are stored in backend memory and are not permanently saved.
- Simulation data is lost when the backend process restarts.
- The simulator uses a simplified AMAT calculation.
- It does not model detailed CPU execution, memory buses, or hardware timing.

---

## Future Improvements

The project can be extended with additional features:

1. **Multi-Level Cache Simulation:** Add L1, L2, and L3 cache levels.
2. **Write Policies:** Implement write-through and write-back policies.
3. **Write Allocation Policies:** Add write-allocate and no-write-allocate.
4. **Cache Comparison:** Compare the performance of different cache configurations.
5. **Advanced Visualizations:** Add animated cache block movement and replacement.
6. **Simulation History:** Save previous simulations for later analysis.
7. **Performance Graphs:** Display hit ratio, miss ratio, and AMAT using charts.
8. **Export Reports:** Allow users to export simulation results.
9. **More Replacement Algorithms:** Add Random and other replacement policies.
10. **Persistent Sessions:** Store simulation sessions in a database.

---

## Contributors

Developed as an academic project for the **Computer Architecture** course.

**Project:** Cache Memory Simulator

**Contributors:**
- Student 1: Add your name here.
- Student 2: Add your teammate's name here.

---

## License

This project was developed for educational and academic purposes.

You are welcome to study, modify, and improve the project for learning and research.