/**
 * APN Technical Template Parser
 * Handles clinical variable injection into communication nodes.
 */

export type TemplateVariables = {
  name?: string;
  client_name?: string;
  project_name?: string;
  project_id?: string;
  task_name?: string;
  invoice_id?: string;
  amount?: string | number;
  due_date?: string;
  secure_link?: string;
  [key: string]: any;
};

export function parseTemplate(template: string, variables: TemplateVariables): string {
  if (!template) return '';
  
  return template.replace(/\{\{(.*?)\}\}/g, (match, key) => {
    const variableKey = key.trim();
    const value = variables[variableKey];
    
    if (value === undefined || value === null) {
      return match; // Keep the original tag if not found in context
    }
    
    return String(value);
  });
}

/**
 * Returns sample data for clinical template preview.
 */
export function getSampleTemplateContext(): TemplateVariables {
  return {
    name: 'Command Officer',
    client_name: 'Solis Energy Hub',
    project_name: 'V8 Kernel Integration',
    project_id: 'APN-PRJ-2025-000412',
    task_name: 'Infrastructure Stabilization',
    invoice_id: 'APN-INV-2025-001088',
    amount: '$12,400.00',
    due_date: 'March 24, 2025',
    secure_link: 'https://www.apnwebworks.ca/secure/handshake/xyz'
  };
}
