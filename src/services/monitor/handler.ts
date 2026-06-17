import { SNSEvent } from "aws-lambda";

const webHookUrl = process.env.SLACK_WEBHOOK_URL;

async function handler(event: SNSEvent, context: any) {
    if (!webHookUrl) {
        throw new Error('SLACK_WEBHOOK_URL environment variable is required');
    }

    for (const record of event.Records) {
        await fetch(webHookUrl, {
            method: 'POST',
            body: JSON.stringify({
                "text": `Jordan is attempting to get aws alarms: ${record.Sns.Message}`
            })
        })
    }
}


export { handler }
