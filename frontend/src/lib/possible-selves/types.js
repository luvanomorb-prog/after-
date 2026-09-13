// frontend/src/lib/possible-selves/types.js

/**
 * @typedef {Object} PossibleSelf
 * @property {string} id
 * @property {string} name
 * @property {string} description
 * @property {number} targetYear
 * @property {string[]} dominantValues
 * @property {string[]} goals
 * @property {string[]} assumptions
 * @property {string[]} gains
 * @property {string[]} tradeoffs
 * @property {string[]} unknowns
 * @property {Object} fingerprint
 * @property {Array} fingerprint.dimensions
 * @property {string} sourceVersion
 * @property {string} createdAt
 * @property {string} scenarioType
 * @property {number} uncertaintyLevel
 */

/**
 * @typedef {Object} IdentityDelta
 * @property {string} dimension
 * @property {string} currentState
 * @property {string} scenarioState
 * @property {string} changeType - 'UNCHANGED' | 'EVOLVED' | 'NEW' | 'REDUCED' | 'UNKNOWN'
 * @property {string} reason
 */

/**
 * @typedef {Object} ScenarioAssumption
 * @property {string} id
 * @property {string} category
 * @property {string} description
 * @property {boolean} isEditable
 * @property {string} defaultValue
 * @property {string} currentValue
 */

/**
 * @typedef {Object} PossibleSelfGenerationInput
 * @property {Object} temporalDNA
 * @property {Object} digitalSelf
 * @property {Array} timeline
 * @property {Array} goals
 * @property {Array} values
 * @property {Array} habits
 * @property {Array} decisions
 * @property {Object} environment
 * @property {number} targetYear
 * @property {string} scenarioType
 */

/**
 * @typedef {Object} ScenarioMemory
 * @property {string} scenarioId
 * @property {string} createdAt
 * @property {string} sourceVersion
 * @property {number} decisionsCount
 * @property {number} assumptionsCount
 * @property {number} conversationsCount
 * @property {string} lastInteraction
 */

/**
 * @typedef {Object} PossibleSelfComparison
 * @property {string[]} scenarioIds
 * @property {Array} dimensions
 * @property {Object} dimension[].name
 * @property {Object} dimension[].values
 */