import { UUID } from "crypto";

export type StatCard = {
  label: string;
  value: number;
};

export type Filters = {
  jurisdictionId: string[];
  industryId: string[];
  complianceId: string[];
  type: string[];
  enforcement: string[];
};

export type DataRow = {
  name: string;
  type: string;
  jurisdictions: string[];
  industries: string[];   
  topic_domains: string[];     
  enforcement: string;
  date: string;
  description: string;
  [key: string]: string | string[]
};


