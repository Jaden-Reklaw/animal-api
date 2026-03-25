# Animal API

A serverless REST API for managing animal records, built with AWS CDK, TypeScript, Lambda, DynamoDB, and API Gateway.

## Project Structure
```
animal-api/
├── .gitignore
├── animals.http                # Sample HTTP requests for testing the API
├── cdk.json                    # CDK app entrypoint
├── package.json                # Project dependencies and scripts
├── README.md                   # Project documentation
├── tsconfig.json               # TypeScript configuration
├── src/
│   ├── enums/
│   │   └── httpMethod.ts       # Supported HTTP methods
│   ├── errors/
│   │   └── error.ts            # Custom error classes
│   ├── infra/
│   │   ├── Launcher.ts         # CDK app launcher
│   │   └── stacks/
│   │       ├── DataStack.ts    # DynamoDB table stack
│   │       ├── LambdaStack.ts  # Lambda function stack
│   │       └── RestApiStack.ts # API Gateway stack
│   ├── models/
│   │   └── animal.ts           # Animal model interface
│   ├── services/
│   │   └── animals/
│   │       ├── data.ts         # CRUD logic for animals
│   │       └── handler.ts      # Lambda handler
│   ├── utils/
│   │   ├── parseUtil.ts        # JSON parsing utility
│   │   ├── stackUtil.ts        # Stack suffix utility
│   │   └── uuidUtil.ts         # UUID generator
│   └── validators/
│       └── validator.ts        # Animal input validator
└── test/
    └── launcher.ts             # Test runner for handler
```

## Getting Started

### Prerequisites

- Node.js (v18+ recommended)
- AWS CLI configured with credentials
- AWS CDK (npm install -g aws-cdk)
- Typescript (npm install -g typescript)
- [Optional] VSCode for debugging

### Installation

1. Clone the repository:

   ```bash
   git clone <repository_url>
    cd animal-api
    ```

2. Install dependencies:

    ```bash
    npm install
    ```

### Deploying to AWS

1. Bootstrap your AWS environment (if not already done):

   ```bash
   cdk bootstrap
   ```
   
2. Deploy the stack:

   ```bash
   cdk deploy --all
   ```
