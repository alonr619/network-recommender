import { Neo4jClient } from '../neo4j-client.js';
import { Tool } from './query.js';

export function setupCrudTools(client: Neo4jClient): Record<string, Tool> {
  return {
    create_node: {
      description: 'Create a new node with specified labels and properties',
      inputSchema: {
        type: 'object',
        properties: {
          labels: {
            type: 'array',
            items: { type: 'string' },
            description: 'Array of labels for the node',
            minItems: 1,
          },
          properties: {
            type: 'object',
            description: 'Properties for the node',
            additionalProperties: true,
          },
        },
        required: ['labels'],
      },
      handler: async (args: any) => {
        const { labels, properties = {} } = args;
        
        const labelString = labels.map((l: string) => `:\`${l}\``).join('');
        const propKeys = Object.keys(properties);
        
        let query;
        if (propKeys.length > 0) {
          const propString = propKeys.map(key => `${key}: $${key}`).join(', ');
          query = `CREATE (n${labelString} {${propString}}) RETURN n`;
        } else {
          query = `CREATE (n${labelString}) RETURN n`;
        }
        
        try {
          const result = await client.runQuery(query, properties, 'WRITE');
          return [{
            type: 'text',
            text: JSON.stringify(result, null, 2),
          }];
        } catch (error) {
          const errorMessage = error instanceof Error ? error.message : String(error);
          return [{
            type: 'text',
            text: `Error creating node: ${errorMessage}`,
          }];
        }
      },
    },

    create_relationship: {
      description: 'Create a relationship between two nodes',
      inputSchema: {
        type: 'object',
        properties: {
          fromNodeMatch: {
            type: 'object',
            description: 'Properties to match the source node',
            additionalProperties: true,
          },
          toNodeMatch: {
            type: 'object',
            description: 'Properties to match the target node',
            additionalProperties: true,
          },
          relationshipType: {
            type: 'string',
            description: 'Type of the relationship',
          },
          properties: {
            type: 'object',
            description: 'Properties for the relationship',
            additionalProperties: true,
          },
        },
        required: ['fromNodeMatch', 'toNodeMatch', 'relationshipType'],
      },
      handler: async (args: any) => {
        const { fromNodeMatch, toNodeMatch, relationshipType, properties = {} } = args;
        
        // Build match clauses
        const fromProps = Object.entries(fromNodeMatch)
          .map(([key, value]) => `${key}: $from_${key}`)
          .join(', ');
        const toProps = Object.entries(toNodeMatch)
          .map(([key, value]) => `${key}: $to_${key}`)
          .join(', ');
        
        // Build relationship properties
        const relPropKeys = Object.keys(properties);
        let relPropString = '';
        if (relPropKeys.length > 0) {
          relPropString = ` {${relPropKeys.map(key => `${key}: $rel_${key}`).join(', ')}}`;
        }
        
        const query = `
          MATCH (from {${fromProps}}), (to {${toProps}})
          CREATE (from)-[r:\`${relationshipType}\`${relPropString}]->(to)
          RETURN from, r, to
        `;
        
        // Build parameters
        const parameters: any = {};
        Object.entries(fromNodeMatch).forEach(([key, value]) => {
          parameters[`from_${key}`] = value;
        });
        Object.entries(toNodeMatch).forEach(([key, value]) => {
          parameters[`to_${key}`] = value;
        });
        Object.entries(properties).forEach(([key, value]) => {
          parameters[`rel_${key}`] = value;
        });
        
        try {
          const result = await client.runQuery(query, parameters, 'WRITE');
          return [{
            type: 'text',
            text: JSON.stringify(result, null, 2),
          }];
        } catch (error) {
          const errorMessage = error instanceof Error ? error.message : String(error);
          return [{
            type: 'text',
            text: `Error creating relationship: ${errorMessage}`,
          }];
        }
      },
    },

    match_nodes: {
      description: 'Find nodes matching specified criteria',
      inputSchema: {
        type: 'object',
        properties: {
          labels: {
            type: 'array',
            items: { type: 'string' },
            description: 'Optional array of labels to filter by',
          },
          properties: {
            type: 'object',
            description: 'Properties to match',
            additionalProperties: true,
          },
          limit: {
            type: 'number',
            description: 'Maximum number of nodes to return',
            default: 25,
          },
        },
      },
      handler: async (args: any) => {
        const { labels = [], properties = {}, limit = 25 } = args;
        
        // Build label string
        const labelString = labels.length > 0 
          ? labels.map((l: string) => `:\`${l}\``).join('')
          : '';
        
        // Build properties match
        const propKeys = Object.keys(properties);
        let whereClause = '';
        if (propKeys.length > 0) {
          const conditions = propKeys.map(key => `n.${key} = $${key}`);
          whereClause = `WHERE ${conditions.join(' AND ')}`;
        }
        
        const query = `
          MATCH (n${labelString})
          ${whereClause}
          RETURN n
          LIMIT ${limit}
        `;
        
        try {
          const result = await client.runQuery(query, properties, 'READ');
          return [{
            type: 'text',
            text: JSON.stringify(result, null, 2),
          }];
        } catch (error) {
          const errorMessage = error instanceof Error ? error.message : String(error);
          return [{
            type: 'text',
            text: `Error matching nodes: ${errorMessage}`,
          }];
        }
      },
    },

    update_node: {
      description: 'Update properties of nodes matching specified criteria',
      inputSchema: {
        type: 'object',
        properties: {
          matchProperties: {
            type: 'object',
            description: 'Properties to match nodes for updating',
            additionalProperties: true,
          },
          setProperties: {
            type: 'object',
            description: 'Properties to set on matched nodes',
            additionalProperties: true,
          },
          removeProperties: {
            type: 'array',
            items: { type: 'string' },
            description: 'Property keys to remove from matched nodes',
          },
        },
        required: ['matchProperties'],
      },
      handler: async (args: any) => {
        const { matchProperties, setProperties = {}, removeProperties = [] } = args;
        
        if (Object.keys(setProperties).length === 0 && removeProperties.length === 0) {
          return [{
            type: 'text',
            text: 'Error: Must provide either setProperties or removeProperties',
          }];
        }
        
        // Build match clause
        const matchProps = Object.entries(matchProperties)
          .map(([key, value]) => `${key}: $match_${key}`)
          .join(', ');
        
        // Build SET clause
        const setClauses: string[] = [];
        if (Object.keys(setProperties).length > 0) {
          const setPropString = Object.keys(setProperties)
            .map((key: string) => `n.${key} = $set_${key}`)
            .join(', ');
          setClauses.push(setPropString);
        }
        
        // Build REMOVE clause
        let removeClause = '';
        if (removeProperties.length > 0) {
          removeClause = `REMOVE ${removeProperties.map((key: string) => `n.${key}`).join(', ')}`;
        }
        
        const query = `
          MATCH (n {${matchProps}})
          ${setClauses.length > 0 ? `SET ${setClauses.join(', ')}` : ''}
          ${removeClause}
          RETURN n
        `;
        
        // Build parameters
        const parameters: any = {};
        Object.entries(matchProperties).forEach(([key, value]) => {
          parameters[`match_${key}`] = value;
        });
        Object.entries(setProperties).forEach(([key, value]) => {
          parameters[`set_${key}`] = value;
        });
        
        try {
          const result = await client.runQuery(query, parameters, 'WRITE');
          return [{
            type: 'text',
            text: JSON.stringify(result, null, 2),
          }];
        } catch (error) {
          const errorMessage = error instanceof Error ? error.message : String(error);
          return [{
            type: 'text',
            text: `Error updating node: ${errorMessage}`,
          }];
        }
      },
    },

    delete_node: {
      description: 'Delete nodes matching specified criteria',
      inputSchema: {
        type: 'object',
        properties: {
          matchProperties: {
            type: 'object',
            description: 'Properties to match nodes for deletion',
            additionalProperties: true,
          },
          detachDelete: {
            type: 'boolean',
            description: 'If true, also delete relationships connected to the node',
            default: true,
          },
        },
        required: ['matchProperties'],
      },
      handler: async (args: any) => {
        const { matchProperties, detachDelete = true } = args;
        
        // Build match clause
        const matchProps = Object.entries(matchProperties)
          .map(([key, value]) => `${key}: $${key}`)
          .join(', ');
        
        const deleteCommand = detachDelete ? 'DETACH DELETE' : 'DELETE';
        
        const query = `
          MATCH (n {${matchProps}})
          ${deleteCommand} n
          RETURN count(n) as deletedCount
        `;
        
        try {
          const result = await client.runQuery(query, matchProperties, 'WRITE');
          return [{
            type: 'text',
            text: JSON.stringify(result, null, 2),
          }];
        } catch (error) {
          const errorMessage = error instanceof Error ? error.message : String(error);
          return [{
            type: 'text',
            text: `Error deleting node: ${errorMessage}`,
          }];
        }
      },
    },
  };
}