// Exam codes shown on the home page.
// "Technology|category page" starts a group. Each exam is "code;name;product slug".
// Leave the slug empty when there is no product yet: the card then opens the category page.
// A * marks a certification whose vendor gives it no exam code.
const LIST = `
AWS|aws
SAA-C03;AWS Certified Solutions Architect - Associate;saa-c03
CLF-C02;AWS Certified Cloud Practitioner;clf-c02
AIF-C01;AWS Certified AI Practitioner;aif-c01-examdumps-aws-certified-ai-practitioner
AIP-C01;AWS Certified Generative AI Developer - Professional;
SOA-C03;AWS Certified CloudOps Engineer - Associate;
SCS-C03;AWS Certified Security - Specialty;
DVA-C02;AWS Certified Developer - Associate;dva-c02
DEA-C01;AWS Certified Data Engineer - Associate;dea-c01
MLA-C01;AWS Certified Machine Learning Engineer - Associate;mla-c01
DOP-C02;AWS Certified DevOps Engineer - Professional;dop-c02
SAP-C02;AWS Certified Solutions Architect - Professional;sap-c02
Azure|microsoft
AZ-104;Azure Administrator Associate;az-104
AZ-305;Azure Solutions Architect Expert;az-305
AZ-900;Azure Fundamentals;az-900
AZ-700;Azure Network Engineer Associate;az-700
AZ-140;Azure Virtual Desktop Specialty;az-140
AI-901;Azure AI Fundamentals;
AI-103;Azure AI Apps and Agents Developer Associate;
AI-200;Azure AI Cloud Developer Associate;
AI-300;Machine Learning Operations Engineer Associate;
DP-300;Azure Database Administrator Associate;dp-300
Microsoft|microsoft
DP-700;Fabric Data Engineer Associate;dp-700
DP-600;Fabric Analytics Engineer Associate;dp-600
PL-300;Power BI Data Analyst Associate;pl-300
SC-900;Security, Compliance, and Identity Fundamentals;sc-900
SC-200;Security Operations Analyst Associate;sc-200
SC-300;Identity and Access Administrator Associate;sc-300
SC-401;Information Security Administrator Associate;sc-401
SC-100;Cybersecurity Architect Expert;sc-100
AB-650;Microsoft 365 Certified: AI Services Administrator Associate;
GCP|gcp
*Professional Cloud Architect;Google Cloud certification;cloud-architect
*Professional Cloud Developer;Google Cloud certification;cloud-developer
*Cloud Digital Leader;Google Cloud certification;cloud-digital-leader
*Associate Cloud Engineer;Google Cloud certification;
*Professional Data Engineer;Google Cloud certification;
*Professional Machine Learning Engineer;Google Cloud certification;
*Professional Cloud Security Engineer;Google Cloud certification;
*Professional Cloud DevOps Engineer;Google Cloud certification;
Cisco|cisco
200-301;Cisco Certified Network Associate (CCNA);200-301-ccna
350-401;Implementing Cisco Enterprise Network Core Technologies (ENCOR);350-401-encor
350-701;Implementing and Operating Cisco Security Core Technologies (SCOR);350-701-scor
350-601;Implementing and Operating Cisco Data Center Core Technologies (DCCOR);350-601-dccor
350-801;Implementing Cisco Collaboration Core Technologies (CLCOR);350-801-clcor
350-501;Service Provider Network Core Technologies (SPCOR);350-501-spcor
350-901;Designing, Deploying and Managing Network Automation Systems (AUTOCOR);350-901-autocor
350-101;Implementing and Operating Cisco Wireless Core Technologies (WLCOR);
350-201;Performing Cybersecurity Using Cisco Security Technologies (CBRCOR);350-201-cbrcor
200-201;Understanding Cisco Cybersecurity Operations Fundamentals (CCNACBR);200-201-ccnacbr
200-901;Automating Networks Using Cisco Platforms (CCNAAUTO);200-901-ccnaauto
300-410;Implementing Cisco Enterprise Advanced Routing and Services (ENARSI);300-410-enarsi
300-415;Implementing Cisco Catalyst SD-WAN Solutions (ENSDWI);300-415-ensdwi
300-420;Designing Cisco Enterprise Networks (ENSLD);300-420-ensld
300-710;Securing Networks with Cisco Firewalls (SNCF);300-710-sncf
300-715;Cisco Identity Services Engine (SISE);300-715-sise
300-620;Cisco Application Centric Infrastructure (DCACI);300-620-dcaci
300-640;Cisco Data Center AI Infrastructure (DCAI);300-640-dcai
810-110;Cisco AI Technical Practitioner (AITECH);810-110-aitech
100-150;Cisco Certified Support Technician Networking;100-150-ccst-networking
CompTIA|comptia
SY0-701;CompTIA Security+;sy0-701
220-1201;CompTIA A+ Core 1 (V15);a-core-1-(v15
220-1202;CompTIA A+ Core 2 (V15);a-core-2-(v15)
N10-009;CompTIA Network+;n10-009
CS0-003;CompTIA Cybersecurity Analyst (CySA+);cs0-003
PT0-003;CompTIA PenTest+;
CV0-004;CompTIA Cloud+;
CAS-005;CompTIA SecurityX;
SAP|sap
C_ABAPD_2601;SAP Certified - Backend Developer - ABAP Cloud;c-abapd-2601
C_TS452_2601;SAP S/4HANA Cloud Private Edition, Sourcing and Procurement;c-ts4522-601
C_S4CPR_2608;SAP S/4HANA Cloud Public Edition, Sourcing and Procurement;c_s4cpr_2608
C_AIG_2604;SAP Certified - SAP Generative AI Developer;c_aig_2604
C_TS4FI_2601;SAP S/4HANA Cloud Private Edition, Financial Accounting;c-ts4fi-2601
C_TS4CO_2601;SAP S/4HANA Cloud Private Edition, Management Accounting;c-ts4co-2601
C_TS422_2601;SAP S/4HANA Cloud Private Edition, Production Planning and Manufacturing;c-ts422-2601
C_TS462_2601;SAP S/4HANA Cloud Private Edition, Sales;c-ts462-2601
C_S43_2601;SAP S/4HANA Cloud Private Edition, Asset Management;c-s43-2601
C_THR81_2605;SAP SuccessFactors Employee Central Core;c-thr81-2605
C_BW4H_2601;SAP Certified - Data Engineer - SAP BW/4HANA;cbw4h2601
C_SEC_2601;SAP Certified - Security Administrator;c-sec-2601
Oracle|oracle
1Z0-830;Java SE 21 Developer Professional;1z0-830
1Z0-829;Java SE 17 Developer;1z0-829
1Z0-1072-26;Oracle Cloud Infrastructure Architect Associate;
1Z0-182;Oracle Database 23ai Administration Associate;1z0-182
1Z0-171;Oracle Database 23ai SQL Associate;1z0-171
1Z0-071;Oracle Database SQL;1z0-071
1Z0-149;Oracle Database Program with PL/SQL;1z0-149
1Z0-082;Oracle Database Administration I;1z0-082
1Z0-083;Oracle Database Administration II;1z0-083
Salesforce|salesforce
AI-201;Salesforce Certified Agentforce Specialist;ai-201
Plat-Admn-201;Salesforce Certified Platform Administrator;plat-admn-201
Plat-Dev-201;Salesforce Certified Platform Developer;plat-dev-201
Snowflake|snowflake
COF-C03;SnowPro Core Certification;
ARA-C01;SnowPro Advanced: Architect;ara-c01
DEA-C02;SnowPro Advanced: Data Engineer;dea-c02
Databricks|databricks
*Data Engineer Associate;Databricks Certified;databricks-certified-data-engineer
*Data Engineer Professional;Databricks Certified;databricks-certified-professional-data-engineer
*Data Analyst Associate;Databricks Certified;databricks-certified-data-analyst
PMI|pmi
PMP;Project Management Professional;pmp
CAPM;Certified Associate in Project Management;capm
PMI-ACP;PMI Agile Certified Practitioner;pmi-acp
ISC2|isc2
CISSP;Certified Information Systems Security Professional;cissp
CCSP;Certified Cloud Security Professional;ccsp
SSCP;Systems Security Certified Practitioner;sscp
CGRC;Governance, Risk and Compliance Certification;cgrc
CC;Certified in Cybersecurity;cc
ISACA|isaca
CISM;Certified Information Security Manager;cism
CISA;Certified Information Systems Auditor;cisa
CRISC;Certified in Risk and Information Systems Control;crisc
AAIA;Advanced in AI Audit;aaia
AAISM;Advanced in AI Security Management;aaism
Scrum Alliance|scrum-alliance
CSM;Certified ScrumMaster;csm
CSPO;Certified Scrum Product Owner;cspo
Broadcom|broadcom
2V0-17.25;VMware Cloud Foundation Administrator;
2V0-13.25;VMware Cloud Foundation Architect;
2V0-15.25;VMware Cloud Foundation Support;
2V0-16.25;VMware vSphere Foundation Administrator;
Dell|dell-emc
D-PST-DY-01;Dell PowerStore Deploy v2;
D-PSC-MN-01;Dell PowerScale Maintenance;d-psc-mn-01
Huawei|huawei
H12-811;HCIA-Datacom;h12-811_v1.0
H13-811;HCIA-Cloud Service;h13-811_v3.0
H13-821;HCIP-Cloud Service Solutions Architect;
H13-311;HCIA-AI;
Adobe|adobe
AD0-E724;Adobe Commerce Developer Professional;ad0-e724
AD0-E725;Adobe Commerce Developer Expert;ad0-e725
AD0-E727;Adobe Commerce Front-End Developer Expert;ad0-e727
AD0-E729;Adobe Commerce Business Practitioner Expert;
Avaya|avaya
7392X;AXP On-Prem (formerly Avaya Aura CC Elite) Implement;
7492X;AXP On-Prem (formerly Avaya Aura CC Elite) Support;
`;

export const exams = [];
let vendor = "";
let page = "";
for (const line of LIST.trim().split("\n")) {
  if (line.includes("|")) {
    [vendor, page] = line.split("|");
    continue;
  }
  const [code, name, slug] = line.split(";");
  exams.push({
    vendor,
    code: code.replace("*", ""),
    name,
    noCode: code.startsWith("*"),
    hasProduct: Boolean(slug),
    href: `/itcertifications/${page}${slug ? `/${encodeURIComponent(slug)}` : ""}`,
  });
}

export const vendors = [...new Set(exams.map((exam) => exam.vendor))];

// One exam from every technology first, then a second one from the first few.
const firsts = vendors.map((v) => exams.find((exam) => exam.vendor === v));
const seconds = vendors
  .slice(0, 5)
  .filter((v) => v !== "GCP")
  .map((v) => exams.filter((exam) => exam.vendor === v)[1]);
export const featured = [...firsts, ...seconds];
