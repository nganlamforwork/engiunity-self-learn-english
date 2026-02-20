const { MongoClient } = require('mongodb');

async function run() {
  const uri = "mongodb+srv://admin:AU8wL9M08sQ80hT7@cluster-0.vxafgvm.mongodb.net/?appName=Cluster-0";
  const client = new MongoClient(uri);

  try {
    await client.connect();
    const db = client.db("enginuity");
    const tasks = await db.collection("writing_tasks").find().toArray();
    console.log(`Total tasks: ${tasks.length}`);
    const attempts = await db.collection("writing_attempts").find().toArray();
    console.log(`Total attempts: ${attempts.length}`);
    
    // Check if any attempt's taskId matches a real task's _id
    for (const a of attempts) {
      const parentTask = tasks.find(t => t._id === a.taskId);
      console.log(`Attempt ${a._id} for task ${a.taskId}: parent exists? ${!!parentTask}`);
      if (parentTask) {
        console.log(`Match found! userId on task: ${parentTask.createdBy} vs userId on attempt: ${a.userId}`);
      }
    }
  } catch (err) {
    console.error(err);
  } finally {
    await client.close();
  }
}
run();
