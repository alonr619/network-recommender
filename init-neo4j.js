const neo4j = require('neo4j-driver');
require('dotenv').config({ path: './mcp/.env' });

async function initializeDatabase() {
  const driver = neo4j.driver(
    process.env.NEO4J_URI,
    neo4j.auth.basic(process.env.NEO4J_USERNAME, process.env.NEO4J_PASSWORD)
  );

  const session = driver.session({ database: process.env.NEO4J_DATABASE });

  try {
    console.log('Connecting to Neo4j...');
    
    // Clear existing data (optional - uncomment if you want to start fresh)
    // await session.run('MATCH (n) DETACH DELETE n');
    // console.log('Cleared existing data');

    // Create constraints
    console.log('Creating constraints...');
    
    await session.run(`
      CREATE CONSTRAINT person_name IF NOT EXISTS
      FOR (p:Person) REQUIRE p.name IS UNIQUE
    `);
    
    await session.run(`
      CREATE CONSTRAINT food_name IF NOT EXISTS
      FOR (f:Food) REQUIRE f.name IS UNIQUE
    `);

    // Create People nodes
    console.log('Creating Person nodes...');
    
    await session.run(`MERGE (x:Person {name: "Xinyu"})`);
    await session.run(`MERGE (alice:Person {name: "Alice"})`);
    await session.run(`MERGE (bob:Person {name: "Bob"})`);

    // Create KNOWS relationships
    console.log('Creating KNOWS relationships...');
    
    await session.run(`
      MATCH (x:Person {name: "Xinyu"}), (alice:Person {name: "Alice"})
      MERGE (x)-[:KNOWS]->(alice)
    `);
    
    await session.run(`
      MATCH (alice:Person {name: "Alice"}), (bob:Person {name: "Bob"})
      MERGE (alice)-[:KNOWS]->(bob)
    `);

    // Create Food nodes
    console.log('Creating Food nodes...');
    
    await session.run(`MERGE (spicy:Food {name: "spicy"})`);
    await session.run(`MERGE (seafood:Food {name: "seafood"})`);

    // Create LIKES relationships
    console.log('Creating LIKES relationships...');
    
    await session.run(`
      MATCH (x:Person {name: "Xinyu"}), (spicy:Food {name: "spicy"})
      MERGE (x)-[:LIKES]->(spicy)
    `);
    
    await session.run(`
      MATCH (x:Person {name: "Xinyu"}), (seafood:Food {name: "seafood"})
      MERGE (x)-[:LIKES]->(seafood)
    `);
    
    await session.run(`
      MATCH (alice:Person {name: "Alice"}), (seafood:Food {name: "seafood"})
      MERGE (alice)-[:LIKES]->(seafood)
    `);

    console.log('Schema initialization completed successfully!');
    
    // Verify the data
    console.log('\nVerifying data...');
    
    const result = await session.run(`
      MATCH (p:Person)
      OPTIONAL MATCH (p)-[:LIKES]->(f:Food)
      OPTIONAL MATCH (p)-[:KNOWS]->(p2:Person)
      RETURN p.name as person, 
             collect(DISTINCT f.name) as likes, 
             collect(DISTINCT p2.name) as knows
      ORDER BY p.name
    `);
    
    console.log('\nDatabase contents:');
    result.records.forEach(record => {
      console.log(`- ${record.get('person')}: likes ${record.get('likes').join(', ') || 'nothing'}, knows ${record.get('knows').join(', ') || 'nobody'}`);
    });

  } catch (error) {
    console.error('Error initializing database:', error);
  } finally {
    await session.close();
    await driver.close();
  }
}

initializeDatabase();