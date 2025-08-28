import { Neo4jClient } from '../neo4j-client.js';

export interface Tool {
  description: string;
  inputSchema: any;
  handler: (args: any) => Promise<any>;
}

export function setupQueryTools(client: Neo4jClient): Record<string, Tool> {
  return {
    execute_cypher: {
      description: 'Execute a Cypher query on the Neo4j database',
      inputSchema: {
        type: 'object',
        properties: {
          query: {
            type: 'string',
            description: 'The Cypher query to execute',
          },
          parameters: {
            type: 'object',
            description: 'Parameters for the query (optional)',
            additionalProperties: true,
          },
          mode: {
            type: 'string',
            enum: ['READ', 'WRITE'],
            description: 'Query mode (READ or WRITE)',
            default: 'READ',
          },
        },
        required: ['query'],
      },
      handler: async (args: any) => {
        const { query, parameters = {}, mode = 'READ' } = args;
        
        try {
          const result = await client.runQuery(query, parameters, mode);
          return [{
            type: 'text',
            text: JSON.stringify(result, null, 2),
          }];
        } catch (error) {
          const errorMessage = error instanceof Error ? error.message : String(error);
          return [{
            type: 'text',
            text: `Error executing query: ${errorMessage}`,
          }];
        }
      },
    },

    find_shortest_path: {
      description: 'Find the shortest path between two nodes',
      inputSchema: {
        type: 'object',
        properties: {
          startNodeMatch: {
            type: 'object',
            description: 'Properties to match the start node',
            additionalProperties: true,
          },
          endNodeMatch: {
            type: 'object',
            description: 'Properties to match the end node',
            additionalProperties: true,
          },
          maxLength: {
            type: 'number',
            description: 'Maximum path length',
            default: 10,
          },
          relationshipTypes: {
            type: 'array',
            items: { type: 'string' },
            description: 'Optional array of relationship types to traverse',
          },
        },
        required: ['startNodeMatch', 'endNodeMatch'],
      },
      handler: async (args: any) => {
        const { startNodeMatch, endNodeMatch, maxLength = 10, relationshipTypes } = args;
        
        // Build the MATCH clauses for start and end nodes
        const startProps = Object.entries(startNodeMatch)
          .map(([key, value]) => `${key}: $startProp_${key}`)
          .join(', ');
        const endProps = Object.entries(endNodeMatch)
          .map(([key, value]) => `${key}: $endProp_${key}`)
          .join(', ');
        
        // Build relationship pattern
        const relPattern = relationshipTypes && relationshipTypes.length > 0
          ? `:${relationshipTypes.join('|')}`
          : '';
        
        const query = `
          MATCH (start {${startProps}}), (end {${endProps}})
          MATCH p = shortestPath((start)-[${relPattern}*..${maxLength}]-(end))
          RETURN p as path, length(p) as pathLength
        `;
        
        // Build parameters
        const parameters: any = {};
        Object.entries(startNodeMatch).forEach(([key, value]) => {
          parameters[`startProp_${key}`] = value;
        });
        Object.entries(endNodeMatch).forEach(([key, value]) => {
          parameters[`endProp_${key}`] = value;
        });
        
        try {
          const result = await client.runQuery(query, parameters, 'READ');
          return [{
            type: 'text',
            text: JSON.stringify(result, null, 2),
          }];
        } catch (error) {
          const errorMessage = error instanceof Error ? error.message : String(error);
          return [{
            type: 'text',
            text: `Error finding shortest path: ${errorMessage}`,
          }];
        }
      },
    },

    get_neighbors: {
      description: 'Get all nodes connected to a specific node',
      inputSchema: {
        type: 'object',
        properties: {
          nodeMatch: {
            type: 'object',
            description: 'Properties to match the node',
            additionalProperties: true,
          },
          relationshipTypes: {
            type: 'array',
            items: { type: 'string' },
            description: 'Optional array of relationship types to filter',
          },
          direction: {
            type: 'string',
            enum: ['IN', 'OUT', 'BOTH'],
            description: 'Direction of relationships',
            default: 'BOTH',
          },
          maxDepth: {
            type: 'number',
            description: 'Maximum depth to traverse',
            default: 1,
          },
        },
        required: ['nodeMatch'],
      },
      handler: async (args: any) => {
        const { nodeMatch, relationshipTypes, direction = 'BOTH', maxDepth = 1 } = args;
        
        // Build the MATCH clause for the node
        const nodeProps = Object.entries(nodeMatch)
          .map(([key, value]) => `${key}: $${key}`)
          .join(', ');
        
        // Build relationship pattern
        let relPattern = relationshipTypes && relationshipTypes.length > 0
          ? `:${relationshipTypes.join('|')}`
          : '';
        
        // Add direction
        let dirPattern;
        if (direction === 'OUT') {
          dirPattern = `(n)-[r${relPattern}*1..${maxDepth}]->(neighbor)`;
        } else if (direction === 'IN') {
          dirPattern = `(n)<-[r${relPattern}*1..${maxDepth}]-(neighbor)`;
        } else {
          dirPattern = `(n)-[r${relPattern}*1..${maxDepth}]-(neighbor)`;
        }
        
        const query = `
          MATCH (n {${nodeProps}})
          MATCH ${dirPattern}
          RETURN DISTINCT neighbor, 
                 type(last(r)) as relationshipType,
                 length(r) as distance
          ORDER BY distance, neighbor.name
        `;
        
        try {
          const result = await client.runQuery(query, nodeMatch, 'READ');
          return [{
            type: 'text',
            text: JSON.stringify(result, null, 2),
          }];
        } catch (error) {
          const errorMessage = error instanceof Error ? error.message : String(error);
          return [{
            type: 'text',
            text: `Error getting neighbors: ${errorMessage}`,
          }];
        }
      },
    },
  };
}