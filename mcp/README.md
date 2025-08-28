# MCP Neo4j Server

A Model Context Protocol (MCP) server that provides comprehensive Neo4j graph database interaction capabilities.

## Features

### Tools

The server exposes the following tools for interacting with Neo4j:

#### Query Operations
- `execute_cypher` - Execute custom Cypher queries with parameters
- `find_shortest_path` - Find shortest path between two nodes
- `get_neighbors` - Get all nodes connected to a specific node

#### Schema Operations
- `get_schema` - Get complete database schema (labels, relationships, properties, constraints, indexes)
- `get_node_count` - Get count of nodes by label
- `get_relationship_count` - Get count of relationships by type
- `get_database_stats` - Get overall database statistics

#### CRUD Operations
- `create_node` - Create new nodes with labels and properties
- `create_relationship` - Create relationships between nodes
- `match_nodes` - Find nodes matching specified criteria
- `update_node` - Update node properties
- `delete_node` - Delete nodes (with optional relationship deletion)

### Resources

The server provides schema information as resources that can be accessed by AI assistants:
- Database schema overview
- Node labels and properties
- Relationship types
- Individual label and relationship type details

## Installation

1. Navigate to the MCP directory:
```bash
cd mcp
```

2. Install dependencies:
```bash
npm install
```

3. Build the TypeScript files:
```bash
npm run build
```

## Configuration

Create a `.env` file in the `mcp` directory with your Neo4j credentials:

```env
NEO4J_URI=neo4j+s://your-database.databases.neo4j.io
NEO4J_USERNAME=neo4j
NEO4J_PASSWORD=your-password
NEO4J_DATABASE=neo4j
```

## Usage

### With Claude Desktop

Add the server to your Claude Desktop configuration file (`~/Library/Application Support/Claude/claude_desktop_config.json` on macOS):

```json
{
  "mcpServers": {
    "neo4j": {
      "command": "node",
      "args": ["/path/to/network-recommender/mcp/build/index.js"],
      "cwd": "/path/to/network-recommender/mcp",
      "env": {
        "NODE_ENV": "production"
      }
    }
  }
}
```

### With Cursor IDE

Add to your Cursor settings:

```json
{
  "mcp": {
    "servers": {
      "neo4j": {
        "command": "node",
        "args": ["./mcp/build/index.js"],
        "cwd": "${workspaceFolder}",
        "env": {
          "NODE_ENV": "production"
        }
      }
    }
  }
}
```

### Direct Usage

Run the server directly:

```bash
node build/index.js
```

Or use the MCP inspector for testing:

```bash
npm run inspector
```

## Development

### Watch Mode

For development, you can run TypeScript in watch mode:

```bash
npm run watch
```

### Testing with Inspector

The MCP inspector allows you to test the server's tools and resources:

```bash
npm run inspector
```

This will open an interactive interface where you can:
- Test all available tools
- Browse available resources
- Execute Cypher queries
- Inspect the database schema

## Example Usage

### Creating a Node

```json
{
  "tool": "create_node",
  "arguments": {
    "labels": ["Person"],
    "properties": {
      "name": "Alice",
      "age": 30,
      "email": "alice@example.com"
    }
  }
}
```

### Finding Connections

```json
{
  "tool": "find_shortest_path",
  "arguments": {
    "startNodeMatch": {"name": "Alice"},
    "endNodeMatch": {"name": "Bob"},
    "maxLength": 5
  }
}
```

### Executing Custom Queries

```json
{
  "tool": "execute_cypher",
  "arguments": {
    "query": "MATCH (n:Person) WHERE n.age > $minAge RETURN n",
    "parameters": {"minAge": 25},
    "mode": "READ"
  }
}
```

## Error Handling

The server includes comprehensive error handling for:
- Connection failures
- Invalid Cypher queries
- Missing environment variables
- Type validation errors

All errors are returned in a structured format that AI assistants can understand and handle appropriately.

## Security Considerations

- Always use environment variables for credentials
- Use read-only mode for queries when possible
- Be cautious with write operations
- Consider using database roles with appropriate permissions
- Never expose the server directly to the internet

## License

This project is part of the network-recommender application.