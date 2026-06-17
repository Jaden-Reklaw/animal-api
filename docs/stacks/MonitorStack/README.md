# MonitorStack

`MonitorStack` adds CloudWatch monitoring for API Gateway client errors.

Source file: `src/infra/stacks/MonitorStack.ts`

## Resources Built

| Resource | CDK construct | Purpose |
| --- | --- | --- |
| `animalsApi4xxAlarm` | `aws-cloudwatch.Alarm` | Enters alarm state when the API returns too many 4XX responses. |
| `4XXError` metric | `aws-cloudwatch.Metric` | Reads API Gateway client error counts for `AnimalsApi`. |

## Inputs

This stack does not currently consume resource objects from other stacks.

Instead, it references the API by CloudWatch metric dimension:

```ts
dimensionsMap: {
    "ApiName": "AnimalsApi"
}
```

## How It Is Built

1. The stack creates a CloudWatch metric.
2. The metric uses namespace `AWS/ApiGateway`.
3. The metric name is `4XXError`.
4. The period is one minute.
5. The statistic is `Sum`.
6. The unit is `COUNT`.
7. The metric is scoped to `ApiName = AnimalsApi`.
8. The stack creates an alarm named `AnimalsApi4xxAlarm`.
9. The alarm evaluates one period.
10. The alarm threshold is `5`, so five or more 4XX responses in one minute triggers the alarm.

## Shared With Other Stacks

This stack does not share resources with other stacks in the current implementation.

## Relationship To RestApiStack

`MonitorStack` is logically tied to `RestApiStack` because it monitors the `AnimalsApi` API Gateway resource. The relationship is currently by convention through the API name rather than by passing a CDK resource reference.

## Dependency Flow

```mermaid
flowchart LR
    RestApiStack["RestApiStack"]
    Api["AnimalsApi"]
    MonitorStack["MonitorStack"]
    Metric["AWS/ApiGateway 4XXError\nApiName=AnimalsApi"]
    Alarm["AnimalsApi4xxAlarm"]

    RestApiStack --> Api
    Api -. "metric dimension name" .-> Metric
    MonitorStack --> Metric
    Metric --> Alarm
```

## Operational Notes

- Because the alarm uses the literal API name, renaming `AnimalsApi` requires updating this stack.
- The alarm currently has no notification action attached.
- The current threshold is useful for detecting bursts of bad client requests or auth failures.

