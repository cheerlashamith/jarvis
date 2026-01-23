
import React from 'react';

export const COLORS = ['#FF6D34', '#3B82F6', '#0D9488', '#8A42E2', '#F59E0B', '#EF4444'];

export const DUMMY_KB = [
  { 
    id: 'kb1', 
    title: 'Pro Plan Synchronization Guide', 
    content: 'Manual permission refresh is required after plan upgrades via the Settings > Account menu. If features remain locked, clear browser cache or use the "Force Sync" button in the admin panel.' 
  },
  { 
    id: 'kb2', 
    title: 'Refund Policy (Official PDF Extract)', 
    content: 'CloudCRM Official Refund Policy: Refunds are processed within 5-7 business days. Users are eligible for a 100% refund if requested within 14 days of the initial purchase and usage is below 10% of the plan limits. Pro-rated refunds are not offered for mid-cycle cancellations.' 
  },
  { 
    id: 'kb3', 
    title: 'Automation Tool Requirements', 
    content: 'Automation features require a minimum of 50 leads to be active in the CRM database. Users on trial plans do not have access to outgoing webhook automations.' 
  },
  {
    id: 'kb4',
    title: 'MongoDB Connection Troubleshooting',
    content: 'CloudCRM uses MongoDB Atlas for high-availability data storage. Connection strings must be whitelisted in the Cloud-Security tab. Common error 403 usually indicates an IP whitelist mismatch.'
  }
];

export const DUMMY_HISTORICAL_TICKETS = [
  { id: 'h1', title: 'Upgrade issues', resolution: 'Force synced the user metadata via Tier 2 terminal. User had a cached session token preventing feature unlock.' },
  { id: 'h2', title: 'Refund Request for accidental upgrade', resolution: 'Approved 100% refund as per the 14-day policy. Usage was verified as 0% via MongoDB logs.' },
  { id: 'h3', title: 'Database Connectivity', resolution: 'Guided user to update their MongoDB Atlas Network Access rules to include CloudCRM static IPs.' }
];
