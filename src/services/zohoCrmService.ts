import { ZohoCrmMatchResult, ZohoCrmRecord } from '../types/domain';
import { normalizeDomain } from '../utils/formatters';

export interface CrmLookupQuery {
  companyName?: string;
  domain?: string;
  businessId?: string;
}

export interface CrmValidationService {
  readonly integrationLabel: string;
  readonly isSimulated: boolean;
  searchRecords(records: ZohoCrmRecord[], query: CrmLookupQuery): ZohoCrmRecord[];
  validateCustomer(records: ZohoCrmRecord[], query: CrmLookupQuery): ZohoCrmMatchResult;
}

function cleanText(val?: string): string {
  return (val ?? '').trim().toLowerCase();
}

export const zohoCrmService: CrmValidationService = {
  integrationLabel: 'Zoho CRM - Simulated Integration',
  isSimulated: true,

  searchRecords(records: ZohoCrmRecord[], query: CrmLookupQuery): ZohoCrmRecord[] {
    const qName = cleanText(query.companyName);
    const qDomain = normalizeDomain(query.domain ?? '');
    const qBiz = cleanText(query.businessId);

    if (!qName && !qDomain && !qBiz) {
      return [];
    }

    return records.filter((rec) => {
      const domainHit = qDomain && rec.normalizedDomain === qDomain;
      const bizHit = qBiz && rec.businessId.toLowerCase() === qBiz;
      const nameHit =
        qName.length >= 3 &&
        (rec.companyName.toLowerCase().includes(qName) ||
          qName.includes(rec.companyName.toLowerCase().split(' ')[0]));
      return Boolean(domainHit || bizHit || nameHit);
    });
  },

  validateCustomer(records: ZohoCrmRecord[], query: CrmLookupQuery): ZohoCrmMatchResult {
    const now = new Date().toISOString();
    const qName = cleanText(query.companyName);
    const qDomain = normalizeDomain(query.domain ?? '');
    const qBiz = cleanText(query.businessId);

    const exactDomain = qDomain ? records.find((r) => r.normalizedDomain === qDomain) : undefined;
    const exactBiz = qBiz ? records.find((r) => r.businessId.toLowerCase() === qBiz) : undefined;
    const exactName = qName ? records.find((r) => r.companyName.toLowerCase() === qName) : undefined;

    const primaryMatch = exactDomain || exactBiz || exactName;
    const potentialMatches = this.searchRecords(records, query);

    if (primaryMatch) {
      const reasons: string[] = [];
      if (exactDomain) reasons.push(`normalized domain (${primaryMatch.normalizedDomain})`);
      if (exactBiz) reasons.push(`business ID (${primaryMatch.businessId})`);
      if (exactName) reasons.push(`company name`);

      return {
        checkedAt: now,
        matched: true,
        matchConfidence: 'Exact',
        matchReason: `Matched simulated Zoho CRM record ${primaryMatch.crmId} by ${reasons.join(' & ')}.`,
        crmRecordId: primaryMatch.crmId,
        crmCompanyName: primaryMatch.companyName,
        crmAccountType: primaryMatch.accountType,
        crmAccountOwner: primaryMatch.internalOwner,
        crmMappedPartnerId: primaryMatch.mappedPartnerId,
        crmMappedPartnerName: primaryMatch.mappedPartnerName,
        potentialMatches,
      };
    }

    if (potentialMatches.length > 0) {
      const top = potentialMatches[0];
      return {
        checkedAt: now,
        matched: true,
        matchConfidence: 'Partial',
        matchReason: `Potential name similarity with simulated Zoho CRM account "${top.companyName}" (${top.crmId}).`,
        crmRecordId: top.crmId,
        crmCompanyName: top.companyName,
        crmAccountType: top.accountType,
        crmAccountOwner: top.internalOwner,
        crmMappedPartnerId: top.mappedPartnerId,
        crmMappedPartnerName: top.mappedPartnerName,
        potentialMatches,
      };
    }

    return {
      checkedAt: now,
      matched: false,
      matchConfidence: 'None',
      matchReason: 'No matching account found in simulated Zoho CRM directory (Net-New Customer).',
      potentialMatches: [],
    };
  },
};
