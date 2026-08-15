"use strict";

Object.defineProperty(exports, "__esModule", { value: true });
exports.SseParser = void 0;

function parseData(raw) {
  if (raw === '[DONE]') return raw;

  const lines = raw.split('\n');
  const values = lines.map(function (line) {
    try {
      return JSON.parse(line);
    } catch (error) {
      return line;
    }
  });

  return values.length === 1 ? values[0] : values;
}

function parseRecord(record) {
  const lines = record.split('\n');
  const dataLines = [];
  let event = 'message';

  lines.forEach(function (line) {
    if (!line || line.charAt(0) === ':') return;

    const separator = line.indexOf(':');
    const field = separator === -1 ? line : line.slice(0, separator);
    const value = separator === -1 ? '' : line.slice(separator + 1).replace(/^ /, '');

    if (field === 'event') event = value || event;
    if (field === 'data') dataLines.push(value);
  });

  if (!dataLines.length) return null;

  const raw = dataLines.join('\n');
  return { event: event, data: parseData(raw), raw: raw };
}

class SseParser {
  constructor() {
    this.buffer = '';
  }

  push(chunk) {
    this.buffer += String(chunk).replace(/\r\n/g, '\n').replace(/\r/g, '\n');
    const events = [];
    let separator = this.buffer.indexOf('\n\n');

    while (separator !== -1) {
      const record = this.buffer.slice(0, separator);
      this.buffer = this.buffer.slice(separator + 2);
      const event = parseRecord(record);
      if (event) events.push(event);
      separator = this.buffer.indexOf('\n\n');
    }

    return events;
  }
}

exports.SseParser = SseParser;
