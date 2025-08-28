import { Neo4jClient } from '../neo4j-client.js';
import { Tool } from './query.js';

export function setupSchemaTools(client: Neo4jClient): Record<string, Tool> {
  return {
    get_schema: {
      description: 'Get the complete database schema including labels, relationships, properties, constraints, and indexes',
      inputSchema: {
        type: 'object',
        properties: {},
      },
      handler: async () => {
        try {
          const schema = await client.getSchema();
          return [{
            type: 'text',
            text: JSON.stringify(schema, null, 2),
          }];
        } catch (error) {
          const errorMessage = error instanceof Error ? error.message : String(error);
          return [{
            type: 'text',
            text: `Error getting schema: ${errorMessage}`,
          }];
        }
      },
    },

    get_node_count: {
      description: 'Get the count of nodes by label',
      inputSchema: {
        type: 'object',
        properties: {
          label: {
            type: 'string',
            description: 'Node label to count (optional, returns all if not specified)',
          },
        },
      },
      handler: async (args: any) => {
        const { label } = args;
        
        let query;
        if (label) {
          query = `MATCH (n:\`${label}\`) RETURN count(n) as count, "${label}" as label`;
        } else {
          query = `
            CALL db.labels() YIELD label
            CALL {
              WITH label
              MATCH (n)
              WHERE label IN labels(n)
              RETURN count(n) as cnt
            }
            RETURN label, cnt as count
            ORDER BY count DESC
          `;
        }
        
        try {
          const result = await client.runQuery(query, {}, 'READ');
          return [{
            type: 'text',
            text: JSON.stringify(result, null, 2),
          }];
        } catch (error) {
          const errorMessage = error instanceof Error ? error.message : String(error);
          return [{
            type: 'text',
            text: `Error counting nodes: ${errorMessage}`,
          }];
        }
      },
    },

    get_relationship_count: {
      description: 'Get the count of relationships by type',
      inputSchema: {
        type: 'object',
        properties: {
          type: {
            type: 'string',
            description: 'Relationship type to count (optional, returns all if not specified)',
          },
        },
      },
      handler: async (args: any) => {
        const { type } = args;
        
        let query;
        if (type) {
          query = `MATCH ()-[r:\`${type}\`]->() RETURN count(r) as count, "${type}" as type`;
        } else {
          query = `
            CALL db.relationshipTypes() YIELD relationshipType
            CALL {
              WITH relationshipType
              MATCH ()-[r]->()
              WHERE type(r) = relationshipType
              RETURN count(r) as cnt
            }
            RETURN relationshipType as type, cnt as count
            ORDER BY count DESC
          `;
        }
        
        try {
          const result = await client.runQuery(query, {}, 'READ');
          return [{
            type: 'text',
            text: JSON.stringify(result, null, 2),
          }];
        } catch (error) {
          const errorMessage = error instanceof Error ? error.message : String(error);
          return [{
            type: 'text',
            text: `Error counting relationships: ${errorMessage}`,
          }];
        }
      },
    },

    get_database_stats: {
      description: 'Get overall database statistics',
      inputSchema: {
        type: 'object',
        properties: {},
      },
      handler: async () => {
        const queries = {
          totalNodes: 'MATCH (n) RETURN count(n) as count',
          totalRelationships: 'MATCH ()-[r]->() RETURN count(r) as count',
          nodesByLabel: `
            CALL db.labels() YIELD label
            CALL {
              WITH label
              MATCH (n)
              WHERE label IN labels(n)
              RETURN count(n) as cnt
            }
            RETURN label, cnt as count
            ORDER BY count DESC
            LIMIT 10
          `,
          relationshipsByType: `
            CALL db.relationshipTypes() YIELD relationshipType
            CALL {
              WITH relationshipType
              MATCH ()-[r]->()
              WHERE type(r) = relationshipType
              RETURN count(r) as cnt
            }
            RETURN relationshipType, cnt as count
            ORDER BY count DESC
            LIMIT 10
          `,
        };
        
        try {
          const stats: Record<string, any> = {};
          
          for (const [key, query] of Object.entries(queries)) {
            const result = await client.runQuery(query, {}, 'READ');
            if (key === 'totalNodes' || key === 'totalRelationships') {
              stats[key] = result.records[0]?.count || 0;
            } else {
              stats[key] = result.records;
            }
          }
          
          return [{
            type: 'text',
            text: JSON.stringify(stats, null, 2),
          }];
        } catch (error) {
          const errorMessage = error instanceof Error ? error.message : String(error);
          return [{
            type: 'text',
            text: `Error getting database stats: ${errorMessage}`,
          }];
        }
      },
    },
  };
}