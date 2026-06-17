import { Duration, Stack, StackProps } from "aws-cdk-lib";
import { Alarm, Metric, Unit } from "aws-cdk-lib/aws-cloudwatch";
import { Construct } from "constructs";

export class MonitorStack extends Stack {

    constructor(scope: Construct, id: string, props?: StackProps) {
        super(scope, id, props);

        const animalsApi4xxAlarm = new Alarm(this, 'animalsApi4xxAlarm', {
            metric: new Metric({
                metricName: '4XXError',
                namespace: 'AWS/ApiGateway',
                period: Duration.minutes(1),
                statistic: 'Sum',
                unit: Unit.COUNT,
                dimensionsMap: {
                    "ApiName": "AnimalsApi"
                }
            }),
            evaluationPeriods: 1,
            threshold: 5,
            alarmName: 'AnimalsApi4xxAlarm'
        });
    }
}