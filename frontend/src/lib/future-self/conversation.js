// frontend/src/lib/future-self/conversation.js

import { generateFutureResponse } from './engine';

export class ConversationEngine {
  constructor(context) {
    this.context = context;
    this.history = [];
    this.mode = 'reflect';
  }
  
  setMode(mode) {
    this.mode = mode;
    return this;
  }
  
  async sendMessage(message) {
    // إضافة رسالة المستخدم
    this.history.push({
      speaker: 'user',
      text: message,
      timestamp: new Date().toISOString()
    });
    
    // توليد استجابة
    const response = generateFutureResponse(message, {
      ...this.context,
      conversation: this
    });
    
    // تأخير الاستجابة
    await new Promise(resolve => setTimeout(resolve, response.delay));
    
    // إضافة الاستجابة
    this.history.push({
      speaker: 'future_self',
      text: response.text,
      type: response.type,
      uncertainty: response.uncertainty,
      timestamp: response.timestamp
    });
    
    return response;
  }
  
  getHistory() {
    return this.history;
  }
  
  getLastMessage() {
    return this.history[this.history.length - 1] || null;
  }
  
  getContext() {
    return {
      mode: this.mode,
      messages: this.history.length,
      lastMessage: this.getLastMessage()
    };
  }
  
  reset() {
    this.history = [];
    this.mode = 'reflect';
    return this;
  }
}