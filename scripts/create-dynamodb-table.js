const { DynamoDBClient } = require("@aws-sdk/client-dynamodb");
const { CreateTableCommand } = require("@aws-sdk/client-dynamodb");

const client = new DynamoDBClient({
  region: process.env.AWS_REGION || "us-east-1",
});

const createTable = async () => {
  const params = {
    TableName: process.env.DYNAMODB_TABLE_NAME || "baby-raffle-predictions",
    KeySchema: [
      {
        AttributeName: "id",
        KeyType: "HASH", // Partition key
      },
    ],
    AttributeDefinitions: [
      {
        AttributeName: "id",
        AttributeType: "S",
      },
      {
        AttributeName: "email",
        AttributeType: "S",
      },
      {
        AttributeName: "submittedAt",
        AttributeType: "S",
      },
    ],
    GlobalSecondaryIndexes: [
      {
        IndexName: "EmailIndex",
        KeySchema: [
          {
            AttributeName: "email",
            KeyType: "HASH",
          },
        ],
        Projection: {
          ProjectionType: "ALL",
        },
        BillingMode: "PAY_PER_REQUEST",
      },
      {
        IndexName: "SubmissionDateIndex",
        KeySchema: [
          {
            AttributeName: "submittedAt",
            KeyType: "HASH",
          },
        ],
        Projection: {
          ProjectionType: "ALL",
        },
        BillingMode: "PAY_PER_REQUEST",
      },
    ],
    BillingMode: "PAY_PER_REQUEST", // On-demand billing
  };

  try {
    const command = new CreateTableCommand(params);
    const result = await client.send(command);
    console.log("Table created successfully:", result.TableDescription.TableName);
    console.log("Table ARN:", result.TableDescription.TableArn);
  } catch (error) {
    if (error.name === "ResourceInUseException") {
      console.log("Table already exists");
    } else {
      console.error("Error creating table:", error);
      process.exit(1);
    }
  }
};

createTable();