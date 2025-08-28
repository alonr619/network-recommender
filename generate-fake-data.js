const neo4j = require('neo4j-driver');
require('dotenv').config({ path: './mcp/.env' });

const firstNames = [
  'Emma', 'Liam', 'Olivia', 'Noah', 'Ava', 'Ethan', 'Sophia', 'Mason', 'Isabella', 'William',
  'Mia', 'James', 'Charlotte', 'Benjamin', 'Amelia', 'Lucas', 'Harper', 'Henry', 'Evelyn', 'Alexander',
  'Abigail', 'Michael', 'Emily', 'Elijah', 'Elizabeth', 'Daniel', 'Sofia', 'Matthew', 'Avery', 'Jackson',
  'Ella', 'Sebastian', 'Madison', 'Aiden', 'Scarlett', 'David', 'Grace', 'Carter', 'Chloe', 'Wyatt',
  'Victoria', 'John', 'Riley', 'Owen', 'Aria', 'Luke', 'Zoey', 'Jack', 'Lily', 'Leo',
  'Sarah', 'Ryan', 'Jessica', 'Nathan', 'Amy', 'Chris', 'Michelle', 'Tom', 'Jennifer', 'Mark',
  'Lisa', 'Paul', 'Karen', 'Steven', 'Betty', 'Andrew', 'Helen', 'Joshua', 'Sandra', 'Kenneth',
  'Donna', 'Kevin', 'Carol', 'Brian', 'Ruth', 'George', 'Sharon', 'Edward', 'Laura', 'Ronald',
  'Kim', 'Timothy', 'Deborah', 'Jason', 'Dorothy', 'Jeffrey', 'Nancy', 'Frank', 'Linda', 'Scott',
  'Gary', 'Eric', 'Susan', 'Stephen', 'Marie', 'Larry', 'Janet', 'Justin', 'Catherine', 'Brandon'
];

const lastNames = [
  'Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis', 'Rodriguez', 'Martinez',
  'Hernandez', 'Lopez', 'Gonzalez', 'Wilson', 'Anderson', 'Thomas', 'Taylor', 'Moore', 'Jackson', 'Martin',
  'Lee', 'Perez', 'Thompson', 'White', 'Harris', 'Sanchez', 'Clark', 'Ramirez', 'Lewis', 'Robinson',
  'Walker', 'Young', 'Allen', 'King', 'Wright', 'Scott', 'Torres', 'Nguyen', 'Hill', 'Flores',
  'Green', 'Adams', 'Nelson', 'Baker', 'Hall', 'Rivera', 'Campbell', 'Mitchell', 'Carter', 'Roberts'
];

const foods = [
  // Cuisines
  'Italian', 'Chinese', 'Mexican', 'Japanese', 'Indian', 'Thai', 'French', 'Greek', 'Spanish', 'Korean',
  'Vietnamese', 'Mediterranean', 'American', 'BBQ', 'Cajun', 'Ethiopian', 'Lebanese', 'Turkish', 'Moroccan', 'Brazilian',
  
  // Food Types
  'Pizza', 'Pasta', 'Sushi', 'Tacos', 'Burgers', 'Seafood', 'Steak', 'Vegetarian', 'Vegan', 'Salads',
  'Sandwiches', 'Soup', 'Curry', 'Ramen', 'Pho', 'Dim Sum', 'Tapas', 'Kebabs', 'Falafel', 'Shawarma',
  
  // Specific Foods
  'Chicken', 'Beef', 'Pork', 'Fish', 'Shrimp', 'Lobster', 'Crab', 'Tofu', 'Rice', 'Noodles',
  'Bread', 'Cheese', 'Eggs', 'Bacon', 'Avocado', 'Quinoa', 'Salmon', 'Tuna', 'Lamb', 'Duck',
  
  // Flavors/Styles
  'Spicy', 'Sweet', 'Sour', 'Salty', 'Umami', 'Grilled', 'Fried', 'Baked', 'Raw', 'Steamed',
  'Roasted', 'Smoked', 'Pickled', 'Fermented', 'Fresh', 'Comfort Food', 'Street Food', 'Fine Dining', 'Fast Food', 'Fusion',
  
  // Desserts & Drinks
  'Ice Cream', 'Chocolate', 'Cake', 'Cookies', 'Pie', 'Donuts', 'Cheesecake', 'Coffee', 'Tea', 'Smoothies'
];

function getRandomElement(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function getRandomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function generateUniqueName(usedNames) {
  let name;
  do {
    name = `${getRandomElement(firstNames)} ${getRandomElement(lastNames)}`;
  } while (usedNames.has(name));
  usedNames.add(name);
  return name;
}

function getRandomSubset(arr, min, max) {
  const count = getRandomInt(min, max);
  const shuffled = [...arr].sort(() => 0.5 - Math.random());
  return shuffled.slice(0, count);
}

async function generateFakeData() {
  const driver = neo4j.driver(
    process.env.NEO4J_URI,
    neo4j.auth.basic(process.env.NEO4J_USERNAME, process.env.NEO4J_PASSWORD)
  );

  const session = driver.session({ database: process.env.NEO4J_DATABASE });

  try {
    console.log('Connecting to Neo4j...');
    
    // Clear existing data
    console.log('Clearing existing data...');
    await session.run('MATCH (n) DETACH DELETE n');
    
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

    // Generate 100 unique person names
    const usedNames = new Set();
    const people = [];
    for (let i = 0; i < 100; i++) {
      people.push(generateUniqueName(usedNames));
    }

    // Create all Person nodes
    console.log('Creating 100 Person nodes...');
    for (const personName of people) {
      await session.run('MERGE (p:Person {name: $name})', { name: personName });
    }

    // Create all Food nodes
    console.log(`Creating ${foods.length} Food nodes...`);
    for (const food of foods) {
      await session.run('MERGE (f:Food {name: $name})', { name: food });
    }

    // Create LIKES relationships (each person likes 3-5 foods)
    console.log('Creating LIKES relationships...');
    for (const personName of people) {
      const likedFoods = getRandomSubset(foods, 3, 5);
      for (const food of likedFoods) {
        await session.run(`
          MATCH (p:Person {name: $personName}), (f:Food {name: $foodName})
          MERGE (p)-[:LIKES]->(f)
        `, { personName, foodName: food });
      }
    }

    // Create KNOWS relationships (each person knows 2-8 other people)
    console.log('Creating KNOWS relationships...');
    for (const personName of people) {
      const numberOfFriends = getRandomInt(2, 8);
      const potentialFriends = people.filter(p => p !== personName);
      const friends = getRandomSubset(potentialFriends, numberOfFriends, numberOfFriends);
      
      for (const friendName of friends) {
        // Create bidirectional relationships for better querying
        await session.run(`
          MATCH (p1:Person {name: $person1}), (p2:Person {name: $person2})
          MERGE (p1)-[:KNOWS]->(p2)
        `, { person1: personName, person2: friendName });
      }
    }

    console.log('Data generation completed successfully!');
    
    // Show statistics
    const stats = await session.run(`
      MATCH (p:Person)
      OPTIONAL MATCH (p)-[:LIKES]->(f:Food)
      OPTIONAL MATCH (p)-[:KNOWS]->(friend:Person)
      WITH p, count(DISTINCT f) as foodCount, count(DISTINCT friend) as friendCount
      RETURN 
        count(p) as totalPeople,
        avg(foodCount) as avgFoodsPerPerson,
        min(foodCount) as minFoods,
        max(foodCount) as maxFoods,
        avg(friendCount) as avgFriendsPerPerson,
        min(friendCount) as minFriends,
        max(friendCount) as maxFriends
    `);
    
    const record = stats.records[0];
    console.log('\n=== Database Statistics ===');
    console.log(`Total People: ${record.get('totalPeople')}`);
    console.log(`Average Foods per Person: ${record.get('avgFoodsPerPerson').toFixed(2)}`);
    console.log(`Min/Max Foods: ${record.get('minFoods')}/${record.get('maxFoods')}`);
    console.log(`Average Friends per Person: ${record.get('avgFriendsPerPerson').toFixed(2)}`);
    console.log(`Min/Max Friends: ${record.get('minFriends')}/${record.get('maxFriends')}`);
    
    // Show sample data
    const sampleResult = await session.run(`
      MATCH (p:Person)
      OPTIONAL MATCH (p)-[:LIKES]->(f:Food)
      OPTIONAL MATCH (p)-[:KNOWS]->(friend:Person)
      WITH p, collect(DISTINCT f.name) as foods, collect(DISTINCT friend.name) as friends
      RETURN p.name as name, foods, friends
      ORDER BY p.name
      LIMIT 5
    `);
    
    console.log('\n=== Sample Data (first 5 people) ===');
    sampleResult.records.forEach(record => {
      const name = record.get('name');
      const foods = record.get('foods');
      const friends = record.get('friends');
      console.log(`\n${name}:`);
      console.log(`  Likes: ${foods.slice(0, 5).join(', ')}${foods.length > 5 ? '...' : ''}`);
      console.log(`  Knows: ${friends.slice(0, 5).join(', ')}${friends.length > 5 ? '...' : ''}`);
    });

  } catch (error) {
    console.error('Error generating fake data:', error);
  } finally {
    await session.close();
    await driver.close();
  }
}

generateFakeData();