/**
 * Data Ingestion Layer
 * Processes and cleans raw behavioral data from frontend
 */

class DataIngestion {
  constructor() {
    this.lastMousePoint = null;
    this.minMovementThreshold = 2; // pixels
    this.minTimeThreshold = 10; // milliseconds
  }

  /**
   * Process mouse movement data
   * - Remove duplicate points
   * - Filter tiny accidental movements
   * - Validate data structure
   */
  processMouseData(data) {
    try {
      // Validate input structure
      if (!this.validateMouseData(data)) {
        return null;
      }

      const { x, y, timestamp, eventType } = data;

      // Remove duplicate points
      if (this.lastMousePoint && 
          Math.abs(x - this.lastMousePoint.x) < this.minMovementThreshold &&
          Math.abs(y - this.lastMousePoint.y) < this.minMovementThreshold &&
          Math.abs(timestamp - this.lastMousePoint.timestamp) < this.minTimeThreshold) {
        return null;
      }

      // Calculate speed and acceleration if we have previous point
      let speed = 0;
      let acceleration = 0;
      
      if (this.lastMousePoint) {
        const distance = Math.sqrt(
          Math.pow(x - this.lastMousePoint.x, 2) + 
          Math.pow(y - this.lastMousePoint.y, 2)
        );
        const timeDiff = timestamp - this.lastMousePoint.timestamp;
        
        if (timeDiff > 0) {
          speed = distance / timeDiff * 1000; // pixels per second
          
          if (this.lastMousePoint.speed !== undefined) {
            acceleration = (speed - this.lastMousePoint.speed) / timeDiff * 1000;
          }
        }
      }

      const processedData = {
        x,
        y,
        timestamp,
        eventType: eventType || 'move',
        speed,
        acceleration,
        processedAt: Date.now()
      };

      this.lastMousePoint = processedData;
      return processedData;

    } catch (error) {
      console.error('Error processing mouse data:', error);
      return null;
    }
  }

  /**
   * Process typing behavior data
   * - Validate typing events
   * - Filter invalid values
   * - Calculate derived metrics
   */
  processTypingData(data) {
    try {
      // Validate input structure
      if (!this.validateTypingData(data)) {
        return null;
      }

      const { key, timestamp, eventType, inputField } = data;

      const processedData = {
        key,
        timestamp,
        eventType: eventType || 'keydown',
        inputField: inputField || 'unknown',
        processedAt: Date.now()
      };

      // Add derived metrics for key release events
      if (eventType === 'keyup') {
        processedData.keyHoldDuration = data.keyHoldDuration || 0;
      }

      return processedData;

    } catch (error) {
      console.error('Error processing typing data:', error);
      return null;
    }
  }

  /**
   * Validate mouse data structure
   */
  validateMouseData(data) {
    return data && 
           typeof data.x === 'number' && 
           typeof data.y === 'number' && 
           typeof data.timestamp === 'number' &&
           data.x >= 0 && data.y >= 0 &&
           data.timestamp > 0;
  }

  /**
   * Validate typing data structure
   */
  validateTypingData(data) {
    return data && 
           typeof data.key === 'string' && 
           typeof data.timestamp === 'number' &&
           data.key.length > 0 &&
           data.timestamp > 0;
  }

  /**
   * Reset session state
   */
  reset() {
    this.lastMousePoint = null;
  }
}

module.exports = new DataIngestion();
