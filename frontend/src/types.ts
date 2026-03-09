export interface Account {
  id: string
  name: string
}

export interface Action {
  tool: string
  params: Record<string, unknown>
  result: string
  is_write: boolean
}

export interface Message {
  id: string
  role: 'user' | 'assistant'
  text: string
  actions?: Action[]
  timestamp: Date
}

export interface GeneratedImage {
  id: string
  dataUrl: string
  prompt: string
  revised_prompt?: string
  size: string
  timestamp: Date
}

export interface MetricAction {
  action_type: string
  value: string
}

export interface AdCreative {
  id?: string
  image_url?: string
  thumbnail_url?: string
  body?: string
  title?: string
  description?: string
  call_to_action_type?: string
  effective_object_story_spec?: Record<string, unknown>
}

export interface InsightRow {
  // IDs (for linking creatives)
  ad_id?: string
  campaign_id?: string
  adset_id?: string
  campaign_name?: string
  adset_name?: string
  ad_name?: string
  // dimension breakdowns
  age?: string
  gender?: string
  publisher_platform?: string
  device_platform?: string
  country?: string
  region?: string
  // reach & engagement
  impressions?: string
  reach?: string
  frequency?: string
  clicks?: string
  unique_clicks?: string
  ctr?: string
  unique_ctr?: string
  inline_link_clicks?: string
  inline_post_engagement?: string
  // cost
  spend?: string
  cpm?: string
  cpc?: string
  cpp?: string
  // conversions
  actions?: MetricAction[]
  action_values?: MetricAction[]
  cost_per_action_type?: MetricAction[]
  purchase_roas?: MetricAction[]
  // outbound
  outbound_clicks?: MetricAction[]
  outbound_clicks_ctr?: MetricAction[]
  unique_outbound_clicks?: MetricAction[]
  // video
  video_play_actions?: MetricAction[]
  video_p25_watched_actions?: MetricAction[]
  video_p50_watched_actions?: MetricAction[]
  video_p75_watched_actions?: MetricAction[]
  video_p100_watched_actions?: MetricAction[]
  video_avg_time_watched_actions?: MetricAction[]
  // quality
  quality_ranking?: string
  engagement_rate_ranking?: string
  conversion_rate_ranking?: string
  // dates
  date_start?: string
  date_stop?: string
}
