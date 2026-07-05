import type { MauticApiClient } from '../api/client.js';
import type { ToolDefinition, ToolHandler } from '../types/index.js';

export const toolDefinitions: ToolDefinition[] = [
  // === Existing campaign tools ===
  {
    name: 'list_campaigns',
    description: 'Get all campaigns with status and statistics',
    inputSchema: {
      type: 'object',
      properties: {
        search: { type: 'string', description: 'Search term' },
        limit: { type: 'number', description: 'Number of results', maximum: 200 },
        start: { type: 'number', description: 'Starting offset' },
        publishedOnly: { type: 'boolean', description: 'Only published campaigns' },
      },
    },
  },
  {
    name: 'get_campaign',
    description: 'Get detailed campaign information including events, canvas settings, and sources',
    inputSchema: {
      type: 'object',
      properties: {
        id: { type: 'number', description: 'Campaign ID' },
      },
      required: ['id'],
    },
  },
  {
    name: 'create_campaign',
    description: 'Create a new campaign with metadata only (use create_event and connect_events to add automation)',
    inputSchema: {
      type: 'object',
      properties: {
        name: { type: 'string', description: 'Campaign name' },
        description: { type: 'string', description: 'Campaign description' },
        isPublished: { type: 'boolean', description: 'Publish immediately' },
        allowRestart: { type: 'boolean', description: 'Allow contacts to restart the campaign' },
        publishUp: { type: 'string', description: 'Publish start date (ISO 8601 or YYYY-MM-DD HH:MM:SS)' },
        publishDown: { type: 'string', description: 'Publish end date (ISO 8601 or YYYY-MM-DD HH:MM:SS)' },
        republishBehavior: { type: 'string', enum: ['restart_on_publish', 'count_only_while_published', 'count_all_time'], description: 'Behavior when republishing' },
      },
      required: ['name'],
    },
  },
  {
    name: 'update_campaign',
    description: 'Update campaign metadata (name, description, publish dates, etc.). Does NOT affect events or canvas',
    inputSchema: {
      type: 'object',
      properties: {
        id: { type: 'number', description: 'Campaign ID' },
        name: { type: 'string', description: 'Campaign name' },
        description: { type: 'string', description: 'Campaign description' },
        isPublished: { type: 'boolean', description: 'Publish immediately' },
        allowRestart: { type: 'boolean', description: 'Allow contacts to restart' },
        publishUp: { type: 'string', description: 'Publish start date (ISO 8601)' },
        publishDown: { type: 'string', description: 'Publish end date (ISO 8601)' },
        republishBehavior: { type: 'string', enum: ['restart_on_publish', 'count_only_while_published', 'count_all_time'] },
      },
      required: ['id'],
    },
  },
  {
    name: 'delete_campaign',
    description: 'Delete a campaign',
    inputSchema: {
      type: 'object',
      properties: {
        id: { type: 'number', description: 'Campaign ID to delete' },
      },
      required: ['id'],
    },
  },
  {
    name: 'add_contact_to_campaign',
    description: 'Add a contact to a campaign',
    inputSchema: {
      type: 'object',
      properties: {
        campaignId: { type: 'number', description: 'Campaign ID' },
        contactId: { type: 'number', description: 'Contact ID' },
      },
      required: ['campaignId', 'contactId'],
    },
  },

  // === Event tools (granular) ===
  {
    name: 'list_event_types',
    description: 'Get all available campaign event types with their configuration (actions, conditions, decisions)',
    inputSchema: {
      type: 'object',
      properties: {
        eventType: { type: 'string', enum: ['action', 'condition', 'decision'], description: 'Filter by event type (optional)' },
      },
    },
  },
  {
    name: 'create_event',
    description: 'Create a new event in a campaign. Returns the event with its real ID. Use connect_events to wire it into the flow',
    inputSchema: {
      type: 'object',
      properties: {
        campaignId: { type: 'number', description: 'Campaign ID' },
        name: { type: 'string', description: 'Event name' },
        type: { type: 'string', description: 'Event type key (e.g., email.send, lead.field_value). Use list_event_types to see all available' },
        eventType: { type: 'string', enum: ['action', 'decision', 'condition'], description: 'Category of event' },
        properties: { type: 'object', description: 'Event-specific configuration properties' },
        triggerMode: { type: 'string', enum: ['immediate', 'interval', 'date', 'optimized'], description: 'When the event triggers (default: immediate)' },
        triggerInterval: { type: 'number', description: 'Interval number (used with triggerMode=interval)' },
        triggerIntervalUnit: { type: 'string', enum: ['i', 'h', 'd', 'm', 'y'], description: 'Interval unit: minutes, hours, days, months, years' },
        triggerDate: { type: 'string', description: 'Absolute trigger date (ISO 8601, used with triggerMode=date)' },
        triggerHour: { type: 'string', description: 'Time of day (HH:MM format)' },
        triggerRestrictedStartHour: { type: 'string', description: 'Restrict to time window start (HH:MM)' },
        triggerRestrictedStopHour: { type: 'string', description: 'Restrict to time window end (HH:MM)' },
        triggerRestrictedDaysOfWeek: { type: 'array', items: { type: 'number' }, description: 'Restrict to days of week (0=Sun, 1=Mon, ...)' },
        description: { type: 'string', description: 'Event description' },
        positionX: { type: 'number', description: 'X position on the canvas (default: 320)' },
        positionY: { type: 'number', description: 'Y position on the canvas (default: 160)' },
        channel: { type: 'string', description: 'Channel (e.g., email) - auto-detected from type if omitted' },
        channelId: { type: 'string', description: 'ID of the channel entity (e.g., email ID)' },
      },
      required: ['campaignId', 'name', 'type', 'eventType'],
    },
  },
  {
    name: 'update_event',
    description: 'Update an existing event properties (name, trigger settings, etc.). Does NOT change canvas position or connections',
    inputSchema: {
      type: 'object',
      properties: {
        eventId: { type: 'number', description: 'Event ID to update' },
        name: { type: 'string', description: 'New event name' },
        description: { type: 'string', description: 'New description' },
        properties: { type: 'object', description: 'New event properties' },
        triggerMode: { type: 'string', enum: ['immediate', 'interval', 'date', 'optimized'] },
        triggerInterval: { type: 'number' },
        triggerIntervalUnit: { type: 'string', enum: ['i', 'h', 'd', 'm', 'y'] },
        triggerDate: { type: 'string', description: 'ISO 8601 date' },
        triggerHour: { type: 'string', description: 'HH:MM format' },
        triggerRestrictedStartHour: { type: 'string' },
        triggerRestrictedStopHour: { type: 'string' },
        triggerRestrictedDaysOfWeek: { type: 'array', items: { type: 'number' } },
        order: { type: 'number', description: 'Execution order' },
      },
      required: ['eventId'],
    },
  },
  {
    name: 'delete_event',
    description: 'Delete an event from a campaign. Automatically removes it from the canvas nodes and all connections',
    inputSchema: {
      type: 'object',
      properties: {
        eventId: { type: 'number', description: 'Event ID to delete' },
        redirectEventId: { type: 'number', description: 'Optional: redirect contacts to this event instead (re-routes incoming connections)' },
      },
      required: ['eventId'],
    },
  },
  {
    name: 'get_events',
    description: 'Get all events in a campaign with their full configuration',
    inputSchema: {
      type: 'object',
      properties: {
        campaignId: { type: 'number', description: 'Campaign ID' },
      },
      required: ['campaignId'],
    },
  },

  // === Connection management ===
  {
    name: 'connect_events',
    description: 'Create a connection between two events in the campaign canvas. Sets parent/child relationship for execution flow',
    inputSchema: {
      type: 'object',
      properties: {
        campaignId: { type: 'number', description: 'Campaign ID' },
        sourceId: { type: ['number', 'string'], description: 'Source event ID (parent). Use "lists" to connect from a segment source' },
        targetId: { type: ['number', 'string'], description: 'Target event ID (child)' },
        anchorSource: { type: 'string', description: 'Source anchor: "yes" for action/positive path, "no" for negative/inaction path, "leadsource" for list source (default: "yes")' },
        anchorTarget: { type: 'string', description: 'Target anchor position: "top", "bottom", "left", "right" (default: "top")' },
      },
      required: ['campaignId', 'sourceId', 'targetId'],
    },
  },
  {
    name: 'disconnect_events',
    description: 'Remove a connection between two events. Removes the parent/child relationship from the execution flow',
    inputSchema: {
      type: 'object',
      properties: {
        campaignId: { type: 'number', description: 'Campaign ID' },
        sourceId: { type: ['number', 'string'], description: 'Source event ID' },
        targetId: { type: ['number', 'string'], description: 'Target event ID' },
      },
      required: ['campaignId', 'sourceId', 'targetId'],
    },
  },
  {
    name: 'get_canvas',
    description: 'Get the full canvas layout (nodes with positions and connections) for a campaign',
    inputSchema: {
      type: 'object',
      properties: {
        campaignId: { type: 'number', description: 'Campaign ID' },
      },
      required: ['campaignId'],
    },
  },
  {
    name: 'update_canvas',
    description: 'Replace the entire canvas layout. WARNING: this replaces ALL nodes and connections. Use connect_events/disconnect_events for granular changes',
    inputSchema: {
      type: 'object',
      properties: {
        campaignId: { type: 'number', description: 'Campaign ID' },
        nodes: { type: 'array', items: { type: 'object', properties: { id: { type: 'string' }, positionX: { type: 'number' }, positionY: { type: 'number' } } }, description: 'Canvas nodes array' },
        connections: { type: 'array', items: { type: 'object', properties: { sourceId: { type: 'string' }, targetId: { type: 'string' }, anchors: { type: 'object', properties: { source: { type: 'string' }, target: { type: 'string' } } } } }, description: 'Canvas connections array' },
      },
      required: ['campaignId'],
    },
  },

  // === Source & segment management ===
  {
    name: 'add_contact_to_campaign',
    description: 'Add a contact to a campaign',
    inputSchema: {
      type: 'object',
      properties: {
        campaignId: { type: 'number', description: 'Campaign ID' },
        contactId: { type: 'number', description: 'Contact ID' },
      },
      required: ['campaignId', 'contactId'],
    },
  },
  {
    name: 'get_campaign_contacts',
    description: 'Get contacts in a campaign with their status',
    inputSchema: {
      type: 'object',
      properties: {
        campaignId: { type: 'number', description: 'Campaign ID' },
        start: { type: 'number', description: 'Starting offset' },
        limit: { type: 'number', description: 'Number of results', maximum: 200 },
      },
      required: ['campaignId'],
    },
  },

  // === Legacy / advanced campaign tools ===
  {
    name: 'create_campaign_with_automation',
    description: '[LEGACY] Create campaign with full event automation. Use create_event + connect_events instead for agent-friendly control',
    inputSchema: {
      type: 'object',
      properties: {
        name: { type: 'string', description: 'Campaign name' },
        description: { type: 'string', description: 'Campaign description' },
        isPublished: { type: 'boolean', description: 'Publish immediately' },
        allowRestart: { type: 'boolean', description: 'Allow campaign restart' },
        events: {
          type: 'array',
          description: 'Array of campaign events',
          items: {
            type: 'object',
            properties: {
              id: { type: 'string', description: 'Event ID (use new1, new2, etc.)' },
              name: { type: 'string', description: 'Event name' },
              type: { type: 'string', description: 'Event type (e.g., email.send, lead.field_value)' },
              eventType: { type: 'string', enum: ['action', 'condition', 'decision'] },
              order: { type: 'number', description: 'Event order' },
              properties: { type: 'object', description: 'Event-specific properties' },
              triggerMode: { type: 'string', enum: ['immediate', 'interval'] },
              triggerInterval: { type: 'number' },
              triggerIntervalUnit: { type: 'string', enum: ['i', 'h', 'd', 'm', 'y'] },
              decisionPath: { type: 'string', enum: ['yes', 'no'] },
              parent: { type: 'object', properties: { id: { type: 'string' } } },
            },
          },
        },
        segments: { type: 'array', description: 'Segment IDs as campaign sources', items: { type: 'number' } },
        forms: { type: 'array', description: 'Form IDs as campaign sources', items: { type: 'number' } },
        canvasSettings: { type: 'object', description: 'Visual campaign builder settings' },
      },
      required: ['name'],
    },
  },
  {
    name: 'execute_campaign',
    description: 'Manually execute/trigger a campaign',
    inputSchema: {
      type: 'object',
      properties: {
        campaignId: { type: 'number', description: 'Campaign ID' },
        contactIds: { type: 'array', items: { type: 'number' }, description: 'Optional: specific contacts to trigger' },
      },
      required: ['campaignId'],
    },
  },
  {
    name: 'clone_campaign',
    description: 'Clone an existing campaign (Mautic 7)',
    inputSchema: {
      type: 'object',
      properties: {
        campaignId: { type: 'number', description: 'ID of the campaign to clone' },
      },
      required: ['campaignId'],
    },
  },
  {
    name: 'export_campaign',
    description: 'Export campaign data with all related assets (Mautic 7)',
    inputSchema: {
      type: 'object',
      properties: {
        campaignId: { type: 'number', description: 'Campaign ID to export' },
      },
      required: ['campaignId'],
    },
  },
  {
    name: 'import_campaign',
    description: 'Import a campaign from JSON data (Mautic 7)',
    inputSchema: {
      type: 'object',
      properties: {
        campaignData: { type: ['object', 'array'], description: 'Campaign JSON data to import. Mautic expects a JSON array of campaign objects.' },
      },
      required: ['campaignData'],
    },
  },
  {
    name: 'get_campaign_event_details',
    description: 'Get detailed metrics for a specific campaign event (Mautic 7)',
    inputSchema: {
      type: 'object',
      properties: {
        eventId: { type: 'number', description: 'Campaign event ID' },
        limit: { type: 'number', description: 'Number of results', maximum: 200 },
        start: { type: 'number', description: 'Starting offset' },
      },
      required: ['eventId'],
    },
  },
  {
    name: 'get_campaign_graph_stats',
    description: 'Get campaign graph statistics for a date range (Mautic 7)',
    inputSchema: {
      type: 'object',
      properties: {
        campaignId: { type: 'number', description: 'Campaign ID' },
        dateFrom: { type: 'string', description: 'Start date (YYYY-MM-DD)' },
        dateTo: { type: 'string', description: 'End date (YYYY-MM-DD)' },
      },
      required: ['campaignId', 'dateFrom', 'dateTo'],
    },
  },
  {
    name: 'get_campaign_map_stats',
    description: 'Get campaign geographic map statistics for a date range (Mautic 7)',
    inputSchema: {
      type: 'object',
      properties: {
        campaignId: { type: 'number', description: 'Campaign ID' },
        dateFrom: { type: 'string', description: 'Start date (YYYY-MM-DD)' },
        dateTo: { type: 'string', description: 'End date (YYYY-MM-DD)' },
      },
      required: ['campaignId', 'dateFrom', 'dateTo'],
    },
  },
];

export const toolHandlers: Record<string, ToolHandler> = {
  async list_campaigns(client: MauticApiClient, args: any) {
    const params: any = {};
    if (args?.search) params.search = args.search;
    if (args?.limit) params.limit = Math.min(args.limit, 200);
    if (args?.start) params.start = args.start;
    if (args?.publishedOnly) params.publishedOnly = args.publishedOnly;

    const response = await client.v1.get('/campaigns', { params });
    const campaigns = response.data.campaigns || response.data;
    return {
      content: [{ type: 'text', text: `Found ${response.data.total || Object.keys(campaigns).length} campaigns:\n${JSON.stringify(campaigns, null, 2)}` }],
    };
  },

  async get_campaign(client: MauticApiClient, args: any) {
    const { id } = args;
    const response = await client.v1.get(`/campaigns/${id}`);
    return {
      content: [{ type: 'text', text: `Campaign details:\n${JSON.stringify(response.data.campaign, null, 2)}` }],
    };
  },

  async create_campaign(client: MauticApiClient, args: any) {
    const payload: Record<string, any> = { name: args.name };
    if (args.description) payload.description = args.description;
    if (args.isPublished !== undefined) payload.isPublished = args.isPublished;
    if (args.allowRestart !== undefined) payload.allowRestart = args.allowRestart;
    if (args.publishUp) payload.publishUp = args.publishUp;
    if (args.publishDown) payload.publishDown = args.publishDown;
    if (args.republishBehavior) payload.republishBehavior = args.republishBehavior;

    const response = await client.v1.post('/campaigns/new', {
      name: args.name,
      description: args.description || '',
      isPublished: args.isPublished !== undefined ? args.isPublished : true,
      allowRestart: args.allowRestart || false,
      events: args.events || [{ id: 'new_1', name: 'Placeholder', type: 'lead.changepoints', eventType: 'action', properties: { points: 0 }, triggerMode: 'immediate' }],
      lists: args.lists || [],
      forms: [],
      canvasSettings: args.canvasSettings || { nodes: [{ id: 'new_1', positionX: 320, positionY: 160 }, { id: 'lists', positionX: 320, positionY: 50 }], connections: [{ sourceId: 'lists', targetId: 'new_1', anchors: { source: 'leadsource', target: 'top' } }] },
    });
    return {
      content: [{ type: 'text', text: `Campaign created successfully:\n${JSON.stringify(response.data.campaign, null, 2)}` }],
    };
  },

  async update_campaign(client: MauticApiClient, args: any) {
    const { id } = args;
    const payload: Record<string, any> = {};
    if (args.name !== undefined) payload.name = args.name;
    if (args.description !== undefined) payload.description = args.description;
    if (args.isPublished !== undefined) payload.isPublished = args.isPublished;
    if (args.allowRestart !== undefined) payload.allowRestart = args.allowRestart;
    if (args.publishUp !== undefined) payload.publishUp = args.publishUp;
    if (args.publishDown !== undefined) payload.publishDown = args.publishDown;
    if (args.republishBehavior !== undefined) payload.republishBehavior = args.republishBehavior;

    const response = await client.v1.patch(`/campaigns/${id}/edit`, payload);
    return {
      content: [{ type: 'text', text: `Campaign updated:\n${JSON.stringify(response.data.campaign, null, 2)}` }],
    };
  },

  async delete_campaign(client: MauticApiClient, args: any) {
    const { id } = args;
    await client.v1.delete(`/campaigns/${id}/delete`);
    return {
      content: [{ type: 'text', text: `Campaign ${id} deleted successfully` }],
    };
  },

  async add_contact_to_campaign(client: MauticApiClient, args: any) {
    const { campaignId, contactId } = args;
    await client.v1.post(`/campaigns/${campaignId}/contact/${contactId}/add`);
    return {
      content: [{ type: 'text', text: `Contact ${contactId} added to campaign ${campaignId} successfully` }],
    };
  },

  // === Event handlers ===
  async list_event_types(client: MauticApiClient, args: any) {
    const response = await client.v1.get('/campaigns/events/types');
    const data = response.data;

    if (args?.eventType) {
      const filtered = data[args.eventType + 's'];
      return {
        content: [{ type: 'text', text: `Available ${args.eventType} types:\n${JSON.stringify(filtered, null, 2)}` }],
      };
    }

    return {
      content: [{ type: 'text', text: `All campaign event types:\n${JSON.stringify(data, null, 2)}` }],
    };
  },

  async create_event(client: MauticApiClient, args: any) {
    const { campaignId, ...eventData } = args;

    const response = await client.v1.post(`/campaigns/${campaignId}/events`, eventData);
    return {
      content: [{ type: 'text', text: `Event created successfully:\n${JSON.stringify(response.data, null, 2)}` }],
    };
  },

  async update_event(client: MauticApiClient, args: any) {
    const { eventId, ...updates } = args;

    const response = await client.v1.put(`/campaigns/events/${eventId}`, updates);
    return {
      content: [{ type: 'text', text: `Event ${eventId} updated:\n${JSON.stringify(response.data, null, 2)}` }],
    };
  },

  async delete_event(client: MauticApiClient, args: any) {
    const { eventId, redirectEventId } = args;
    const payload: Record<string, any> = {};
    if (redirectEventId) payload.redirectEventId = redirectEventId;

    const response = await client.v1.delete(`/campaigns/events/${eventId}`, { data: payload });
    return {
      content: [{ type: 'text', text: `Event ${eventId} deleted:\n${JSON.stringify(response.data, null, 2)}` }],
    };
  },

  async get_events(client: MauticApiClient, args: any) {
    const { campaignId } = args;
    const response = await client.v1.get(`/campaigns/${campaignId}`);
    const events = response.data.campaign?.events || [];
    return {
      content: [{ type: 'text', text: `Events in campaign ${campaignId}:\n${JSON.stringify(events, null, 2)}` }],
    };
  },

  // === Connection handlers ===
  async connect_events(client: MauticApiClient, args: any) {
    const { campaignId, sourceId, targetId, anchorSource, anchorTarget } = args;

    const response = await client.v1.post(`/campaigns/${campaignId}/connections`, {
      sourceId: String(sourceId),
      targetId: String(targetId),
      anchorSource: anchorSource || 'yes',
      anchorTarget: anchorTarget || 'top',
    });
    return {
      content: [{ type: 'text', text: `Connection created:\n${JSON.stringify(response.data, null, 2)}` }],
    };
  },

  async disconnect_events(client: MauticApiClient, args: any) {
    const { campaignId, sourceId, targetId } = args;

    const response = await client.v1.delete(`/campaigns/${campaignId}/connections`, {
      data: { sourceId: String(sourceId), targetId: String(targetId) },
    });
    return {
      content: [{ type: 'text', text: `Connection removed:\n${JSON.stringify(response.data, null, 2)}` }],
    };
  },

  async get_canvas(client: MauticApiClient, args: any) {
    const { campaignId } = args;
    const response = await client.v1.get(`/campaigns/${campaignId}/canvas`);
    return {
      content: [{ type: 'text', text: `Canvas layout for campaign ${campaignId}:\n${JSON.stringify(response.data, null, 2)}` }],
    };
  },

  async update_canvas(client: MauticApiClient, args: any) {
    const { campaignId, nodes, connections } = args;

    const response = await client.v1.put(`/campaigns/${campaignId}/canvas`, {
      nodes: nodes || [],
      connections: connections || [],
    });
    return {
      content: [{ type: 'text', text: `Canvas updated:\n${JSON.stringify(response.data, null, 2)}` }],
    };
  },

  // === Legacy handlers ===
  async create_campaign_with_automation(client: MauticApiClient, args: any) {
    const payload: any = {
      name: args.name,
      description: args.description || '',
      isPublished: args.isPublished !== undefined ? args.isPublished : true,
      allowRestart: args.allowRestart || false,
    };

    if (args.events?.length > 0) payload.events = args.events;
    if (args.segments?.length > 0) payload.lists = args.segments.map((id: number) => ({ id }));
    if (args.forms?.length > 0) payload.forms = args.forms.map((id: number) => ({ id }));
    if (args.canvasSettings) payload.canvasSettings = args.canvasSettings;

    const response = await client.v1.post('/campaigns/new', payload);
    return {
      content: [{ type: 'text', text: `Campaign with automation created successfully:\n${JSON.stringify(response.data.campaign, null, 2)}` }],
    };
  },

  async execute_campaign(client: MauticApiClient, args: any) {
    const { campaignId, contactIds } = args;
    const payload: any = {};
    if (contactIds?.length > 0) payload.contactIds = contactIds;

    const response = await client.v1.post(`/campaigns/${campaignId}/trigger`, payload);
    return {
      content: [{ type: 'text', text: `Campaign ${campaignId} executed successfully:\n${JSON.stringify(response.data, null, 2)}` }],
    };
  },

  async get_campaign_contacts(client: MauticApiClient, args: any) {
    const { campaignId, start, limit } = args;
    const params: any = {};
    if (start) params.start = start;
    if (limit) params.limit = Math.min(limit, 200);

    const response = await client.v1.get(`/campaigns/${campaignId}/contacts`, { params });
    return {
      content: [{ type: 'text', text: `Campaign ${campaignId} contacts:\n${JSON.stringify(response.data, null, 2)}` }],
    };
  },

  async clone_campaign(client: MauticApiClient, args: any) {
    const { campaignId } = args;
    const response = await client.v1.post(`/campaigns/clone/${campaignId}`);
    return {
      content: [{ type: 'text', text: `Campaign ${campaignId} cloned successfully:\n${JSON.stringify(response.data.campaign || response.data, null, 2)}` }],
    };
  },

  async export_campaign(client: MauticApiClient, args: any) {
    const { campaignId } = args;
    const response = await client.v1.get(`/campaigns/export/${campaignId}`);
    return {
      content: [{ type: 'text', text: `Campaign ${campaignId} export data:\n${JSON.stringify(response.data, null, 2)}` }],
    };
  },

  async import_campaign(client: MauticApiClient, args: any) {
    const { campaignData } = args;
    const response = await client.v1.post('/campaigns/import', campaignData);
    return {
      content: [{ type: 'text', text: `Campaign imported successfully:\n${JSON.stringify(response.data.campaign || response.data, null, 2)}` }],
    };
  },

  async get_campaign_event_details(client: MauticApiClient, args: any) {
    const { eventId, limit, start } = args;
    const params: any = {};
    if (limit) params.limit = Math.min(limit, 200);
    if (start) params.start = start;

    const response = await client.v1.get(`/campaigns/events/${eventId}`, { params });
    return {
      content: [{ type: 'text', text: `Campaign event ${eventId} details:\n${JSON.stringify(response.data, null, 2)}` }],
    };
  },

  async get_campaign_graph_stats(client: MauticApiClient, args: any) {
    const { campaignId, dateFrom, dateTo } = args;
    const response = await client.v1.get(`/campaigns/${campaignId}`, {
      params: { dateFrom, dateTo },
    });
    return {
      content: [{ type: 'text', text: `Campaign ${campaignId} stats (${dateFrom} to ${dateTo}):\n${JSON.stringify(response.data, null, 2)}` }],
    };
  },

  async get_campaign_map_stats(client: MauticApiClient, args: any) {
    const { campaignId, dateFrom, dateTo } = args;
    const response = await client.v1.get(`/campaigns/${campaignId}`, {
      params: { dateFrom, dateTo },
    });
    return {
      content: [{ type: 'text', text: `Campaign ${campaignId} map stats (${dateFrom} to ${dateTo}):\n${JSON.stringify(response.data, null, 2)}` }],
    };
  },
};
