import ServiceDetailLayout from "../ServiceDetailLayout";

export const metadata = {
  title: "Cybersecurity Services - Global Infotech India",
  description:
    "VAPT, security audits, firewall hardening, and 24/7 threat monitoring by Global Infotech India.",
};

export default function CybersecurityPage() {
  return (
    <ServiceDetailLayout
      badge="Zero-Trust Defense"
      title="Enterprise Cybersecurity Services"
      highlight="Cybersecurity"
      subtitle="Protect your web apps, APIs, cloud servers, and customer data with thorough penetration testing, compliance audits, and proactive defense."
      capabilities={[
        {
          title: "VAPT & Penetration Testing",
          description:
            "Manual and automated vulnerability assessments across web apps, mobile apps, and REST APIs to uncover risks before attackers do.",
          tag: "OWASP Top 10 · API Security",
        },
        {
          title: "Cloud & Server Hardening",
          description:
            "Secure AWS, Linux, Nginx, SSL/TLS, WAF rules, and DDoS mitigation to keep production infrastructure resilient.",
          tag: "SSL · WAF · Firewall",
        },
        {
          title: "Data Encryption & Auth Audits",
          description:
            "Review JWT/session handling, role-based access control, and AES-256 encryption for sensitive business records.",
          tag: "AES-256 · RBAC Audits",
        },
        {
          title: "24/7 Threat Monitoring",
          description:
            "Real-time log alerting, intrusion detection, and rapid incident response for mission-critical applications.",
          tag: "24/7 SOC Monitoring",
        },
        {
          title: "Compliance Readiness",
          description:
            "Structured security documentation, backup verification, and access governance aligned with enterprise audits.",
          tag: "ISO & SOC Aligned",
        },
        {
          title: "Secure Code Review",
          description:
            "Deep architecture and dependency review to eliminate injection flaws, XSS, CSRF, and supply-chain vulnerabilities.",
          tag: "DevSecOps Ready",
        },
      ]}
      deliverables={[
        "Executive & Technical VAPT Report",
        "Prioritized Remediation Checklist",
        "WAF & Firewall Configuration",
        "SSL/TLS & Header Hardening",
        "Automated Backup & Recovery Plan",
        "Re-test Verification Certificate",
      ]}
      ctaTitle="Secure Your Digital Infrastructure Today"
      ctaDescription="Schedule a security assessment with our engineering team."
    />
  );
}
