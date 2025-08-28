#!/usr/bin/env node

import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListResourcesRequestSchema,
  ReadResourceRequestSchema,
  ListToolsRequestSchema,
  McpError,
  ErrorCode
} from "@modelcontextprotocol/sdk/types.js";
import * as dotenv from 'dotenv';
import { Neo4jClient } from './neo4j-client.js';
import { setupQueryTools } from './tools/query.js';
import { setupSchemaTools } from './tools/schema.js';
import { setupCrudTools } from './tools/crud.js';
import { setupSchemaResources } from './resources/schema.js';

// Load environment variables
dotenv.config();

// Validate required environment variables
const requiredEnvVars = ['NEO4J_URI', 'NEO4J_USERNAME', 'NEO4J_PASSWORD'];
for (const envVar of requiredEnvVars) {
  if (!process.env[envVar]) {
    console.error(`Error: Missing required environment variable ${envVar}`);
    process.exit(1);
  }
}

// Create Neo4j client
const neo4jClient = new Neo4jClient(
  process.env.NEO4J_URI!,
  process.env.NEO4J_USERNAME!,
  process.env.NEO4J_PASSWORD!,
  process.env.NEO4J_DATABASE
);

// Create MCP server
const server = new Server(
  {
    name: "mcp-neo4j",
    version: "0.1.0",
  },
  {
    capabilities: {
      resources: {},
      tools: {},
    },
  }
);

// Setup tools
const queryTools = setupQueryTools(neo4jClient);
const schemaTools = setupSchemaTools(neo4jClient);
const crudTools = setupCrudTools(neo4jClient);

// Combine all tools
const allTools = {
  ...queryTools,
  ...schemaTools,
  ...crudTools,
};

// Setup resources
const schemaResources = setupSchemaResources(neo4jClient);

// Handle list tools request
server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: Object.entries(allTools).map(([name, tool]) => ({
      name,
      description: tool.description,
      inputSchema: tool.inputSchema,
    })),
  };
});

// Handle tool execution
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;
  
  const tool = allTools[name];
  if (!tool) {
    throw new McpError(
      ErrorCode.MethodNotFound,
      `Tool '${name}' not found`
    );
  }

  try {
    const result = await tool.handler(args);
    return { content: result };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    throw new McpError(
      ErrorCode.InternalError,
      `Tool execution failed: ${errorMessage}`
    );
  }
});

// Handle list resources request
server.setRequestHandler(ListResourcesRequestSchema, async () => {
  const resources = await schemaResources.list();
  return { resources };
});

// Handle read resource request
server.setRequestHandler(ReadResourceRequestSchema, async (request) => {
  const { uri } = request.params;
  const resource = await schemaResources.read(uri);
  
  if (!resource) {
    throw new McpError(
      ErrorCode.InvalidRequest,
      `Resource '${uri}' not found`
    );
  }
  
  return { contents: [resource] };
});

// Handle server shutdown
process.on('SIGINT', async () => {
  console.error('Shutting down MCP Neo4j server...');
  await neo4jClient.close();
  process.exit(0);
});

process.on('SIGTERM', async () => {
  console.error('Shutting down MCP Neo4j server...');
  await neo4jClient.close();
  process.exit(0);
});

// Start the server
async function main() {
  try {
    // Test Neo4j connection
    await neo4jClient.testConnection();
    console.error('Connected to Neo4j database');
    
    // Start MCP server
    const transport = new StdioServerTransport();
    await server.connect(transport);
    console.error('MCP Neo4j server started');
  } catch (error) {
    console.error('Failed to start server:', error);
    await neo4jClient.close();
    process.exit(1);
  }
}

main().catch(console.error);