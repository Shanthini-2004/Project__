# API Reference Guide

## Base URLs

- **Development**: `http://localhost:3000`
- **Production**: (To be configured)

## Routes Endpoints

### GET /routes

Retrieve all maritime routes with their emissions data.

**Response:**

```json
{
  "status": "success",
  "data": [
    {
      "id": "route_001",
      "routeId": "R001",
      "vesselType": "Container",
      "fuelType": "HFO",
      "year": 2024,
      "ghgIntensity": 91.0,
      "fuelConsumption": 5000,
      "distance": 12000,
      "totalEmissions": 4500,
      "isBaseline": true
    }
  ]
}
```

### POST /routes/:routeId/baseline

Set a specific route as the baseline for comparisons.

**Parameters:**

- `routeId` (path): Route ID to set as baseline

**Response:**

```json
{
  "status": "success",
  "message": "Route R001 set as baseline"
}
```

### GET /routes/comparison

Get comparison data between baseline and other routes.

**Response:**

```json
{
  "status": "success",
  "data": {
    "baseline": {
      "routeId": "R001",
      "ghgIntensity": 91.0
    },
    "comparisons": [
      {
        "routeId": "R002",
        "baselineGhgIntensity": 91.0,
        "comparisonGhgIntensity": 88.0,
        "percentDifference": -3.3,
        "compliant": true,
        "year": 2024
      }
    ]
  }
}
```

## Compliance Endpoints

### GET /compliance/cb

Get or compute compliance balance for a ship/year combination.

**Query Parameters:**

- `shipId` (required): Ship identifier
- `year` (required): Year

**Response:**

```json
{
  "status": "success",
  "data": {
    "shipId": "ship1",
    "year": 2025,
    "cb": 250000,
    "isSurplus": true,
    "isDeficit": false,
    "isCompliant": true
  }
}
```

### GET /compliance/adjusted-cb

Get compliance balance after banking adjustments.

**Query Parameters:**

- `shipId` (required): Ship identifier
- `year` (required): Year

**Response:**

```json
{
  "status": "success",
  "data": {
    "shipId": "ship1",
    "year": 2025,
    "adjustedCb": 250000,
    "isCompliant": true
  }
}
```

## Banking Endpoints

### GET /banking/records

Retrieve banking records for a ship/year.

**Query Parameters:**

- `shipId` (required): Ship identifier
- `year` (required): Year

**Response:**

```json
{
  "status": "success",
  "data": {
    "shipId": "ship1",
    "year": 2025,
    "bankedAmount": 150000
  }
}
```

### POST /banking/bank

Bank a positive compliance balance for future use.

**Request Body:**

```json
{
  "shipId": "ship1",
  "year": 2025,
  "amount": 250000
}
```

**Response:**

```json
{
  "status": "success",
  "message": "Banked 250000 gCO₂eq for ship ship1",
  "data": {
    "shipId": "ship1",
    "year": 2025,
    "bankedAmount": 250000
  }
}
```

### POST /banking/apply

Apply banked surplus to offset a deficit.

**Request Body:**

```json
{
  "shipId": "ship1",
  "year": 2025,
  "amount": 100000
}
```

**Response:**

```json
{
  "status": "success",
  "message": "Applied 100000 gCO₂eq from banked balance",
  "data": {
    "shipId": "ship1",
    "year": 2025,
    "applied": 100000,
    "remaining": 150000
  }
}
```

## Pooling Endpoints

### POST /pools

Create a new compliance pool with multiple ships.

**Request Body:**

```json
{
  "year": 2025,
  "members": [
    {
      "shipId": "ship1",
      "cbBefore": 100000
    },
    {
      "shipId": "ship2",
      "cbBefore": -80000
    }
  ]
}
```

**Validations:**

- Sum of all members' CB must be ≥ 0
- All ship IDs must be unique
- Each member must have valid CB values

**Response:**

```json
{
  "status": "success",
  "message": "Pool created successfully",
  "data": {
    "poolId": "pool_1732592400000",
    "year": 2025,
    "totalCB": 20000,
    "isValid": true,
    "members": [
      {
        "shipId": "ship1",
        "cbBefore": 100000,
        "cbAfter": 50000,
        "allocation": -50000
      },
      {
        "shipId": "ship2",
        "cbBefore": -80000,
        "cbAfter": -30000,
        "allocation": 50000
      }
    ]
  }
}
```

### GET /pools/:poolId

Retrieve details of a specific pool.

**Parameters:**

- `poolId` (path): Pool identifier

**Response:**

```json
{
  "status": "success",
  "data": {
    "poolId": "pool_1732592400000",
    "year": 2025,
    "totalCB": 20000,
    "isValid": true,
    "members": [
      {
        "shipId": "ship1",
        "cbBefore": 100000,
        "cbAfter": 50000,
        "allocation": -50000
      },
      {
        "shipId": "ship2",
        "cbBefore": -80000,
        "cbAfter": -30000,
        "allocation": 50000
      }
    ]
  }
}
```

## Error Responses

### 400 Bad Request

```json
{
  "status": "error",
  "message": "Missing required query parameters: shipId, year"
}
```

### 404 Not Found

```json
{
  "status": "error",
  "message": "Pool not found"
}
```

### 500 Server Error

```json
{
  "status": "error",
  "message": "Internal server error details"
}
```

## Constants & Formulas

### Target GHG Intensity

```
89.3368 gCO₂e/MJ (2% below 91.16)
```

### Compliance Balance Formula

```
CB = (Target Intensity - Actual Intensity) × Energy in Scope
Energy in Scope = Fuel Consumption × 41,000 MJ/t
```

### Percentage Difference

```
% Diff = ((Comparison / Baseline) - 1) × 100
```

## Status Codes

| Code | Meaning      |
| ---- | ------------ |
| 200  | Success      |
| 201  | Created      |
| 400  | Bad Request  |
| 404  | Not Found    |
| 409  | Conflict     |
| 500  | Server Error |

## Rate Limiting

Currently no rate limiting is implemented. This should be added for production.

## Authentication

Currently no authentication is implemented. Add JWT or API keys for production.

## Pagination

Pagination is not implemented for list endpoints. Add for scalability.

## Example Workflows

### Workflow 1: Compare Routes and Set Baseline

1. `GET /routes` - Get all routes
2. `POST /routes/R001/baseline` - Set R001 as baseline
3. `GET /routes/comparison` - Get comparison data

### Workflow 2: Bank and Apply Surplus

1. `GET /compliance/cb?shipId=ship1&year=2025` - Get CB (positive)
2. `POST /banking/bank` - Bank the surplus
3. `GET /banking/records?shipId=ship1&year=2025` - Verify banking
4. `POST /banking/apply` - Apply to another ship's deficit

### Workflow 3: Create Pool

1. `GET /compliance/cb?shipId=ship1&year=2025` - Get ship1 CB (positive)
2. `GET /compliance/cb?shipId=ship2&year=2025` - Get ship2 CB (negative)
3. `POST /pools` - Create pool with both ships
4. `GET /pools/{poolId}` - Verify pool allocations

---

**API Version**: 1.0
**Last Updated**: November 26, 2025
