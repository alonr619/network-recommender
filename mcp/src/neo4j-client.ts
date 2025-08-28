import neo4j, { Driver, Session, Result, Record } from 'neo4j-driver';

export interface QueryResult {
  records: any[];
  summary?: any;
}

export class Neo4jClient {
  private driver: Driver;
  private database?: string;

  constructor(
    uri: string,
    username: string,
    password: string,
    database?: string
  ) {
    this.driver = neo4j.driver(
      uri,
      neo4j.auth.basic(username, password),
      {
        maxConnectionLifetime: 60 * 60 * 1000, // 1 hour
        maxConnectionPoolSize: 50,
        connectionAcquisitionTimeout: 60 * 1000, // 60 seconds
      }
    );
    this.database = database;
  }

  async testConnection(): Promise<void> {
    const session = this.getSession();
    try {
      await session.run('RETURN 1 as test');
    } finally {
      await session.close();
    }
  }

  getSession(mode: 'READ' | 'WRITE' = 'READ'): Session {
    const sessionConfig: any = {};
    if (this.database) {
      sessionConfig.database = this.database;
    }
    sessionConfig.defaultAccessMode = mode === 'READ' 
      ? neo4j.session.READ 
      : neo4j.session.WRITE;
    
    return this.driver.session(sessionConfig);
  }

  async runQuery(
    cypher: string,
    parameters: any = {},
    mode: 'READ' | 'WRITE' = 'READ'
  ): Promise<QueryResult> {
    const session = this.getSession(mode);
    try {
      const result = await session.run(cypher, parameters);
      const records = result.records.map(record => this.recordToObject(record));
      return {
        records,
        summary: {
          counters: result.summary.counters,
          updateStatistics: result.summary.updateStatistics,
          notifications: result.summary.notifications,
        }
      };
    } catch (error) {
      if (error instanceof Error) {
        throw new Error(`Cypher query failed: ${error.message}`);
      }
      throw error;
    } finally {
      await session.close();
    }
  }

  private recordToObject(record: Record): any {
    const obj: any = {};
    record.keys.forEach((key) => {
      const value = record.get(key);
      obj[key] = this.convertNeo4jType(value);
    });
    return obj;
  }

  private convertNeo4jType(value: any): any {
    if (value === null || value === undefined) {
      return null;
    }

    // Handle Neo4j Integer type
    if (neo4j.isInt(value)) {
      return value.toNumber();
    }

    // Handle Node
    if (value && value.labels) {
      return {
        type: 'node',
        id: this.convertNeo4jType(value.identity),
        labels: value.labels,
        properties: this.convertProperties(value.properties),
      };
    }

    // Handle Relationship
    if (value && value.type && value.start && value.end) {
      return {
        type: 'relationship',
        id: this.convertNeo4jType(value.identity),
        relationshipType: value.type,
        startNodeId: this.convertNeo4jType(value.start),
        endNodeId: this.convertNeo4jType(value.end),
        properties: this.convertProperties(value.properties),
      };
    }

    // Handle Path
    if (value && value.segments) {
      return {
        type: 'path',
        start: this.convertNeo4jType(value.start),
        end: this.convertNeo4jType(value.end),
        segments: value.segments.map((segment: any) => ({
          start: this.convertNeo4jType(segment.start),
          relationship: this.convertNeo4jType(segment.relationship),
          end: this.convertNeo4jType(segment.end),
        })),
        length: value.length,
      };
    }

    // Handle Arrays
    if (Array.isArray(value)) {
      return value.map(item => this.convertNeo4jType(item));
    }

    // Handle Objects
    if (typeof value === 'object' && value !== null) {
      const converted: any = {};
      for (const key in value) {
        converted[key] = this.convertNeo4jType(value[key]);
      }
      return converted;
    }

    return value;
  }

  private convertProperties(properties: any): any {
    if (!properties) return {};
    
    const converted: any = {};
    for (const key in properties) {
      converted[key] = this.convertNeo4jType(properties[key]);
    }
    return converted;
  }

  async getSchema(): Promise<{
    nodeLabels: string[];
    relationshipTypes: string[];
    properties: { label: string; properties: string[] }[];
    constraints: any[];
    indexes: any[];
  }> {
    const session = this.getSession('READ');
    try {
      // Get node labels
      const labelsResult = await session.run('CALL db.labels()');
      const nodeLabels = labelsResult.records.map(r => r.get('label'));

      // Get relationship types
      const relsResult = await session.run('CALL db.relationshipTypes()');
      const relationshipTypes = relsResult.records.map(r => r.get('relationshipType'));

      // Get properties for each label
      const properties: { label: string; properties: string[] }[] = [];
      for (const label of nodeLabels) {
        const propsResult = await session.run(
          `MATCH (n:\`${label}\`) 
           WITH DISTINCT keys(n) as allKeys 
           UNWIND allKeys as keys 
           UNWIND keys as key 
           RETURN DISTINCT key`
        );
        const props = propsResult.records.map(r => r.get('key'));
        if (props.length > 0) {
          properties.push({ label, properties: props });
        }
      }

      // Get constraints
      const constraintsResult = await session.run('SHOW CONSTRAINTS');
      const constraints = constraintsResult.records.map(r => this.recordToObject(r));

      // Get indexes
      const indexesResult = await session.run('SHOW INDEXES');
      const indexes = indexesResult.records.map(r => this.recordToObject(r));

      return {
        nodeLabels,
        relationshipTypes,
        properties,
        constraints,
        indexes,
      };
    } catch (error) {
      // Fallback for older Neo4j versions or limited permissions
      try {
        const labelsResult = await session.run('CALL db.labels()');
        const nodeLabels = labelsResult.records.map(r => r.get('label'));
        
        const relsResult = await session.run('CALL db.relationshipTypes()');
        const relationshipTypes = relsResult.records.map(r => r.get('relationshipType'));
        
        return {
          nodeLabels,
          relationshipTypes,
          properties: [],
          constraints: [],
          indexes: [],
        };
      } catch (fallbackError) {
        throw new Error('Failed to retrieve database schema');
      }
    } finally {
      await session.close();
    }
  }

  async close(): Promise<void> {
    await this.driver.close();
  }
}