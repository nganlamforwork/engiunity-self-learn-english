const { MongoClient } = require('mongodb');

async function run() {
  const uri = "mongodb+srv://admin:AU8wL9M08sQ80hT7@cluster-0.vxafgvm.mongodb.net/?appName=Cluster-0";
  const client = new MongoClient(uri);

  try {
    await client.connect();
    const db = client.db("enginuity");
    const tasks = await db.collection("writing_tasks").find({}, {projection: {_id: 1, name: 1}}).limit(5).toArray();
    console.log("Found tasks:", JSON.stringify(tasks, null, 2));
  } finally {
    await client.close();
  }
}
run();
