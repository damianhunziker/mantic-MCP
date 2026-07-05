export interface MauticCampaign {
  id: number;
  name: string;
  description?: string;
  isPublished: boolean;
  publishUp?: string;
  publishDown?: string;
  dateAdded?: string;
  createdBy?: string;
  allowRestart?: boolean;
  republishBehavior?: string | null;
  canvasSettings?: MauticCanvasSettings;
  events?: MauticCampaignEvent[];
  lists?: Array<{ id: number; name: string }>;
  forms?: Array<{ id: number; name: string }>;
  stats?: {
    sentCount: number;
    readCount: number;
    clickCount: number;
  };
}

export interface MauticCampaignEvent {
  id: number;
  name: string;
  description?: string;
  type: string;
  eventType: 'action' | 'decision' | 'condition';
  order: number;
  properties: Record<string, any>;
  triggerMode?: 'immediate' | 'interval' | 'date' | 'optimized' | null;
  triggerInterval?: number;
  triggerIntervalUnit?: 'i' | 'h' | 'd' | 'm' | 'y' | null;
  triggerDate?: string | null;
  triggerHour?: string | null;
  triggerRestrictedStartHour?: string | null;
  triggerRestrictedStopHour?: string | null;
  triggerRestrictedDaysOfWeek?: number[];
  triggerWindow?: number | null;
  decisionPath?: 'yes' | 'no' | null;
  channel?: string | null;
  channelId?: string | null;
  parent?: { id: number } | null;
  children?: Array<{ id: number }>;
  dateAdded?: string;
}

export interface MauticCanvasSettings {
  nodes: MauticCanvasNode[];
  connections: MauticCanvasConnection[];
}

export interface MauticCanvasNode {
  id: string;
  positionX: number;
  positionY: number;
}

export interface MauticCanvasConnection {
  sourceId: string;
  targetId: string;
  anchors: {
    source: string;
    target: string;
  };
}

export interface EventTypeConfig {
  key: string;
  label: string;
  description?: string;
  formType?: string | null;
  formTypeOptions?: Record<string, any>;
  formTheme?: string | null;
  channel?: string | null;
  channelIdField?: string | null;
  connectionRestrictions?: Record<string, any>;
  extraProperties?: Record<string, any>;
}
