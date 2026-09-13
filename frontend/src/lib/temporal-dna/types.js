// frontend/src/lib/temporal-dna/types.js

/**
 * @typedef {Object} TemporalVersion
 * @property {string} id
 * @property {string} label - 'v1', 'v2', 'v3'
 * @property {number} timestamp
 * @property {string} description
 * @property {string[]} changes
 * @property {TemporalDimension[]} dimensions
 * @property {string[]} coreIdentity
 */

/**
 * @typedef {Object} Evidence
 * @property {string} id
 * @property {string} type - 'memory' | 'decision' | 'statement' | 'observation'
 * @property {string} description
 * @property {number} year
 * @property {string} source - 'USER_PROVIDED' | 'INFERRED' | 'SIMULATION'
 * @property {number} confidence - 0-1
 */

/**
 * @typedef {Object} EvidenceConnection
 * @property {string} dimensionId
 * @property {string} evidenceId
 * @property {string} relationship - 'supports' | 'contradicts' | 'influences'
 * @property {number} strength - 0-1
 */

/**
 * @typedef {Object} ChangeLog
 * @property {string} id
 * @property {string} type - 'increase' | 'decrease' | 'emergence' | 'disappearance' | 'modification'
 * @property {string} dimensionName
 * @property {string} fromValue
 * @property {string} toValue
 * @property {number} year
 * @property {string} reason
 * @property {string[]} relatedEvents
 */

/**
 * @typedef {Object} ScenarioFingerprint
 * @property {string} scenarioId
 * @property {string} scenarioName
 * @property {number} year
 * @property {Object} dimensions
 * @property {string} dimensions[].name
 * @property {number} dimensions[].intensity - 0-10
 * @property {string} dimensions[].color
 */

/**
 * @typedef {Object} TemporalDNA
 * @property {string} userId
 * @property {number} currentYear
 * @property {TemporalDimension[]} dimensions
 * @property {TemporalMutation[]} mutations
 * @property {string[]} coreIdentity
 * @property {TemporalVersion[]} versions
 * @property {Evidence[]} evidences
 * @property {EvidenceConnection[]} evidenceConnections
 * @property {ChangeLog[]} changeLog
 * @property {ScenarioFingerprint[]} scenarioFingerprints
 * @property {Object} metadata
 * @property {string} metadata.lastUpdated
 * @property {string} metadata.basedOn
 * @property {string} metadata.sources
 * @property {string} metadata.version
 */

/**
 * @typedef {Object} RealityState
 * @property {'current' | 'historical' | 'simulated'} type
 * @property {number} year
 * @property {string} label
 * @property {boolean} isActive
 */