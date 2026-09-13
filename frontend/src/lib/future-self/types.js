// frontend/src/lib/future-self/types.js

/**
 * @typedef {Object} FutureSelf
 * @property {string} id
 * @property {string} scenarioId
 * @property {string} name
 * @property {number} currentAge
 * @property {number} targetYear
 * @property {string[]} personalityEvolution
 * @property {string[]} dominantValues
 * @property {string[]} beliefs
 * @property {string[]} habits
 * @property {SimulatedExperience[]} majorExperiences
 * @property {SimulatedDecision[]} decisions
 * @property {string[]} regrets
 * @property {string[]} achievements
 * @property {string[]} unresolvedQuestions
 * @property {string} worldview
 * @property {SpeechProfile} speechProfile
 * @property {FutureSelfMemory} memory
 * @property {string[]} uncertainty
 * @property {SimulationContext} simulationContext
 */

/**
 * @typedef {Object} SpeechProfile
 * @property {string} tone - 'warm' | 'direct' | 'reflective' | 'neutral'
 * @property {number} pace - 0-1 (slow to fast)
 * @property {number} formality - 0-1 (casual to formal)
 * @property {number} emotionality - 0-1 (low to high)
 * @property {string[]} vocabulary
 * @property {number} humor - 0-1
 * @property {number} hesitation - 0-1
 * @property {number} silenceFrequency - 0-1
 * @property {number} directness - 0-1
 */

/**
 * @typedef {Object} FutureSelfMemory
 * @property {string[]} inheritedMemories
 * @property {string[]} simulatedMemories
 * @property {string[]} conversationMemories
 */

/**
 * @typedef {Object} SimulatedExperience
 * @property {string} id
 * @property {number} year
 * @property {string} title
 * @property {string} description
 * @property {string} type - 'career' | 'relationship' | 'health' | 'location' | 'financial' | 'personal'
 * @property {string} cause
 * @property {string} effect
 * @property {number} confidence
 * @property {string} source
 */

/**
 * @typedef {Object} SimulatedDecision
 * @property {string} id
 * @property {number} year
 * @property {string} description
 * @property {string} context
 * @property {string[]} alternatives
 * @property {string} chosenPath
 * @property {string[]} consequences
 * @property {number} uncertainty
 */

/**
 * @typedef {Object} SimulationContext
 * @property {string} scenarioId
 * @property {string} scenarioName
 * @property {number} targetYear
 * @property {string[]} activeAssumptions
 * @property {string[]} uncertainties
 * @property {string} sourceVersion
 */

/**
 * @typedef {Object} ScenarioBranch
 * @property {string} id
 * @property {string} parentScenarioId
 * @property {string} decision
 * @property {string[]} assumptions
 * @property {SimulatedExperience[]} timeline
 * @property {string[]} consequences
 * @property {string[]} uncertainty
 * @property {string} createdAt
 */

/**
 * @typedef {Object} SimulationSessionSummary
 * @property {string} sessionId
 * @property {string} scenarioId
 * @property {number} targetYear
 * @property {number} duration
 * @property {string[]} majorTopics
 * @property {string[]} decisionsDiscussed
 * @property {string} userReflections
 * @property {Object[]} chosenActions
 * @property {string[]} uncertainties
 * @property {string} createdAt
 */

/**
 * @typedef {Object} SimulationWorld
 * @property {number} year
 * @property {string} timeOfDay
 * @property {string} location
 * @property {string} weather
 * @property {string} technologyLevel
 * @property {string} environment
 * @property {string} socialContext
 */