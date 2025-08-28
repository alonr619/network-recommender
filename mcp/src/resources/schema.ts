import { Neo4jClient } from '../neo4j-client.js';

export interface Resource {
  uri: string;
  name: string;
  description?: string;
  mimeType?: string;
}

export interface ResourceContent {
  uri: string;
  mimeType: string;
  text?: string;
}

export function setupSchemaResources(client: Neo4jClient) {
  return {
    async list(): Promise<Resource[]> {
      try {
        const schema = await client.getSchema();
        
        const resources: Resource[] = [
          {
            uri: 'neo4j://schema/overview',
            name: 'Database Schema Overview',
            description: 'Complete overview of the Neo4j database schema',
            mimeType: 'application/json',
          },
          {
            uri: 'neo4j://schema/labels',
            name: 'Node Labels',
            description: 'All node labels in the database',
            mimeType: 'application/json',
          },
          {
            uri: 'neo4j://schema/relationships',
            name: 'Relationship Types',
            description: 'All relationship types in the database',
            mimeType: 'application/json',
          },
          {
            uri: 'neo4j://schema/properties',
            name: 'Node Properties',
            description: 'Properties for each node label',
            mimeType: 'application/json',
          },
        ];
        
        // Add resources for each node label
        for (const label of schema.nodeLabels) {
          resources.push({
            uri: `neo4j://schema/label/${encodeURIComponent(label)}`,
            name: `Label: ${label}`,
            description: `Schema information for ${label} nodes`,
            mimeType: 'application/json',
          });
        }
        
        // Add resources for each relationship type
        for (const relType of schema.relationshipTypes) {
          resources.push({
            uri: `neo4j://schema/relationship/${encodeURIComponent(relType)}`,
            name: `Relationship: ${relType}`,
            description: `Schema information for ${relType} relationships`,
            mimeType: 'application/json',
          });
        }
        
        return resources;
      } catch (error) {
        console.error('Error listing schema resources:', error);
        return [];
      }
    },

    async read(uri: string): Promise<ResourceContent | null> {
      try {
        const parts = uri.split('/');
        
        if (uri === 'neo4j://schema/overview') {
          const schema = await client.getSchema();
          return {
            uri,
            mimeType: 'application/json',
            text: JSON.stringify(schema, null, 2),
          };
        }
        
        if (uri === 'neo4j://schema/labels') {
          const schema = await client.getSchema();
          return {
            uri,
            mimeType: 'application/json',
            text: JSON.stringify({ labels: schema.nodeLabels }, null, 2),
          };
        }
        
        if (uri === 'neo4j://schema/relationships') {
          const schema = await client.getSchema();
          return {
            uri,
            mimeType: 'application/json',
            text: JSON.stringify({ relationshipTypes: schema.relationshipTypes }, null, 2),
          };
        }
        
        if (uri === 'neo4j://schema/properties') {
          const schema = await client.getSchema();
          return {
            uri,
            mimeType: 'application/json',
            text: JSON.stringify({ properties: schema.properties }, null, 2),
          };
        }
        
        // Handle specific label schema
        if (uri.startsWith('neo4j://schema/label/')) {
          const label = decodeURIComponent(parts[parts.length - 1]);
          
          // Get sample data and properties for this label
          const sampleQuery = `
            MATCH (n:\`${label}\`)
            RETURN n LIMIT 5
          `;
          
          const countQuery = `
            MATCH (n:\`${label}\`)
            RETURN count(n) as count
          `;
          
          const propertiesQuery = `
            MATCH (n:\`${label}\`)
            WITH DISTINCT keys(n) as allKeys
            UNWIND allKeys as keys
            UNWIND keys as key
            RETURN DISTINCT key
          `;
          
          const [sampleResult, countResult, propertiesResult] = await Promise.all([
            client.runQuery(sampleQuery, {}, 'READ'),
            client.runQuery(countQuery, {}, 'READ'),
            client.runQuery(propertiesQuery, {}, 'READ'),
          ]);
          
          const labelInfo = {
            label,
            nodeCount: countResult.records[0]?.count || 0,
            properties: propertiesResult.records.map(r => r.key),
            samples: sampleResult.records.map(r => r.n),
          };
          
          return {
            uri,
            mimeType: 'application/json',
            text: JSON.stringify(labelInfo, null, 2),
          };
        }
        
        // Handle specific relationship type schema
        if (uri.startsWith('neo4j://schema/relationship/')) {
          const relType = decodeURIComponent(parts[parts.length - 1]);
          
          // Get sample data and properties for this relationship type
          const sampleQuery = `
            MATCH (a)-[r:\`${relType}\`]->(b)
            RETURN a, r, b LIMIT 5
          `;
          
          const countQuery = `
            MATCH ()-[r:\`${relType}\`]->()
            RETURN count(r) as count
          `;
          
          const propertiesQuery = `
            MATCH ()-[r:\`${relType}\`]->()
            WITH DISTINCT keys(r) as allKeys
            UNWIND allKeys as keys
            UNWIND keys as key
            RETURN DISTINCT key
          `;
          
          const [sampleResult, countResult, propertiesResult] = await Promise.all([
            client.runQuery(sampleQuery, {}, 'READ'),
            client.runQuery(countQuery, {}, 'READ'),
            client.runQuery(propertiesQuery, {}, 'READ').catch(() => ({ records: [] })),
          ]);
          
          const relationshipInfo = {
            relationshipType: relType,
            relationshipCount: countResult.records[0]?.count || 0,
            properties: propertiesResult.records.map(r => r.key),
            samples: sampleResult.records.map(r => ({
              source: r.a,
              relationship: r.r,
              target: r.b,
            })),
          };
          
          return {
            uri,
            mimeType: 'application/json',
            text: JSON.stringify(relationshipInfo, null, 2),
          };
        }
        
        return null;
      } catch (error) {
        console.error('Error reading schema resource:', error);
        return null;
      }
    },
  };
}