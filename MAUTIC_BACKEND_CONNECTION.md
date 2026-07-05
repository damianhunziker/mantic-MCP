# Verbindung zum Mautic Backend Fork

Dieser MCP-Server (`damianhunziker/mantic-MCP`) arbeitet mit dem Backend-Fork
`damianhunziker/mautic` (Branch `feat/campaign-canvas-api`) zusammen.

## Benötigte Backend-Änderungen

Die folgenden granularen API-Endpunkte müssen im Mautic Backend existieren.
Sie wurden im Fork `damianhunziker/mautic` auf Branch `feat/campaign-canvas-api` implementiert.

### Neue Endpunkte (vom MCP Server genutzt)

| MCP Tool | Backend Endpoint |
|---|---|
| `list_event_types` | `GET /api/campaigns/events/types` |
| `create_event` | `POST /api/campaigns/{id}/events` |
| `update_event` | `PUT /api/campaigns/events/{eventId}` |
| `delete_event` | `DELETE /api/campaigns/events/{eventId}` |
| `connect_events` | `POST /api/campaigns/{id}/connections` |
| `disconnect_events` | `DELETE /api/campaigns/{id}/connections` |
| `get_canvas` | `GET /api/campaigns/{id}/canvas` |
| `update_canvas` | `PUT /api/campaigns/{id}/canvas` |

### Bestehende Endpunkte (keine Änderung nötig)

| MCP Tool | Backend Endpoint |
|---|---|
| `list_campaigns` | `GET /api/campaigns` |
| `get_campaign` | `GET /api/campaigns/{id}` |
| `create_campaign` | `POST /api/campaigns/new` |
| `update_campaign` | `PATCH /api/campaigns/{id}/edit` |
| `delete_campaign` | `DELETE /api/campaigns/{id}/delete` |
| `add_contact_to_campaign` | `POST /api/campaigns/{id}/contact/{leadId}/add` |
| `get_campaign_contacts` | `GET /api/campaigns/{id}/contacts` |
| `clone_campaign` | `POST /api/campaigns/clone/{campaignId}` |
| `export_campaign` | `GET /api/campaigns/export/{campaignId}` |
| `import_campaign` | `POST /api/campaigns/import` |

### Backend-Controller

**Datei:** `app/bundles/CampaignBundle/Controller/Api/CampaignCanvasApiController.php`

Implementiert das Read-Modify-Write-Pattern:
1. Campaign mit Events + Canvas aus DB laden
2. Änderung vornehmen (Event hinzufügen/löschen, Connection ändern)
3. `CampaignModel::setEvents()` + `CampaignModel::setCanvasSettings()` mit den vollständigen Arrays aufrufen

**Datei:** `app/bundles/CampaignBundle/Config/config.php`

8 neue Routen registriert.

---

## Ohne Backend-Änderungen

Falls die Backend-Endpunkte nicht verfügbar sind, fallen die neuen granularen Tools
mit einer Fehlermeldung (`404` oder `Method Not Allowed`). Die alten Tools
(`create_campaign_with_automation`, `clone_campaign`, etc.) funktionieren weiterhin
mit dem bestehenden Mautic REST API.
