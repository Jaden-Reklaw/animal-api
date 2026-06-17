# RestApiStack

`RestApiStack` builds the API Gateway REST API, protects it with Cognito, and connects the `/animals` resource to the animals Lambda.

Source file: `src/infra/stacks/RestApiStack.ts`

## Resources Built

| Resource | CDK construct | Purpose |
| --- | --- | --- |
| `AnimalsApi` | `aws-apigateway.RestApi` | Public REST API for animal operations. |
| `AnimalsApiAuthorizer` | `CognitoUserPoolsAuthorizer` | Validates Cognito tokens from the `Authorization` header. |
| `/animals` | API Gateway resource | Groups animal methods under one endpoint. |
| `GET /animals` | API Gateway method | Reads one or more animals. |
| `POST /animals` | API Gateway method | Creates an animal. |
| `PUT /animals` | API Gateway method | Updates an animal. |
| `DELETE /animals` | API Gateway method | Deletes an animal after Lambda-level admin authorization. |
| CORS preflight | `defaultCorsPreflightOptions` | Allows browser clients to call the API. |

## Inputs

```ts
interface RestApiStackProps extends StackProps {
    animalsLambdaIntegration: LambdaIntegration,
    userPool: IUserPool
}
```

`animalsLambdaIntegration` is created by `LambdaStack`. `userPool` is created by `AuthStack`.

## How It Is Built

1. The stack creates a REST API named `AnimalsApi`.
2. It creates a Cognito user pools authorizer named `AnimalsApiAuthorizer`.
3. The authorizer uses the shared Cognito user pool.
4. The authorizer reads tokens from `method.request.header.Authorization`.
5. The authorizer is attached to the API.
6. The stack defines shared method options requiring Cognito authorization.
7. The stack defines shared CORS options allowing all origins and methods.
8. It creates the `/animals` resource with CORS enabled.
9. It adds `GET`, `POST`, `PUT`, and `DELETE` methods.
10. Each method uses the shared Lambda integration and Cognito authorization options.

## Resources Consumed From Other Stacks

| Consumed resource | Source | How it is used |
| --- | --- | --- |
| `animalsLambdaIntegration` | `LambdaStack` | Integration target for every `/animals` method. |
| `userPool` | `AuthStack` | Source user pool for the Cognito authorizer. |

## Dependency Flow

```mermaid
flowchart LR
    LambdaStack["LambdaStack"]
    Integration["animalsLambdaIntegration"]
    AuthStack["AuthStack"]
    UserPool["userPool"]
    RestApiStack["RestApiStack"]
    Api["AnimalsApi"]
    Authorizer["AnimalsApiAuthorizer"]
    Animals["/animals methods"]

    LambdaStack --> Integration
    AuthStack --> UserPool
    Integration --> RestApiStack
    UserPool --> RestApiStack
    RestApiStack --> Api
    Api --> Authorizer
    Api --> Animals
    Animals --> Integration
    Authorizer --> Animals
```

## Request Pattern

Every `/animals` method follows the same high-level pattern:

1. Browser or API client sends a request with an `Authorization` header.
2. API Gateway validates the token through Cognito.
3. API Gateway forwards the request to the animals Lambda.
4. The Lambda chooses behavior based on `event.httpMethod`.
5. The Lambda returns an `APIGatewayProxyResult`.

## Security Notes

- Cognito authentication is required for all configured `/animals` methods.
- Admin-only delete behavior is enforced inside Lambda by checking Cognito group claims.
- CORS allows all origins and all methods, which is convenient for development but should be reviewed before production use.

