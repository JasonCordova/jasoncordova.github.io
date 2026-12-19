import './index.css';
import { useState } from 'react';
import Image from 'next/image';
import EarthCamLogo from '../../../public/earthcam.webp';
import BroadridgeLogo from '../../../public/broadridge.webp';
import HarmonLogo from '../../../public/harmon.webp';
import AWSLogo from '../../../public/aws.webp';
import SolutionsArchitectBadge from '../../../public/aws_solutions_architect.webp';
import CloudPractitionerBadge from '../../../public/aws_certified_practitioner.webp';
import NJITLogo from '../../../public/njit.webp';

const tabs = [
    { id: "work", label: "Work" },
    { id: "education", label: "Education" },
    { id: "certifications", label: "Certifications" },
];

function ExperienceCard({ logo, logoAlt, company, title, date, children }) {
    return (
        <article className="fade-in exp-cell">
            <header className="exp-card-header">
                <Image src={logo} className="exp-img" alt={logoAlt} />
                <div className="exp-info">
                    <h3 className="exp-company">{company}</h3>
                    <p className="exp-title">{title}</p>
                    <p className="exp-date">{date}</p>
                </div>
            </header>
            {children}
        </article>
    );
}

export default function ExperiencePanel() {
    const [tab, setTab] = useState("work");

    return (
        <section id="experience" className="body-panel" aria-labelledby="experience-title">
            <h2 id="experience-title" className="panel-title fade-in">Experience</h2>

            <div className="tab-list fade-in" role="group" aria-label="Experience categories">
                <div className={`experience-tab ${tab}`}>
                    <div className="tab-cell" aria-hidden="true" />
                    {tabs.map(({ id, label }) => (
                        <button
                            key={id}
                            type="button"
                            className="tab-option"
                            aria-pressed={tab === id}
                            onClick={() => setTab(id)}
                        >
                            {label}
                        </button>
                    ))}
                </div>
            </div>

            <div className="exp-holder" data-reveal-group data-reveal-key={tab} data-reveal-motion="fade">
                {tab === "work" && (
                    <>
                        <ExperienceCard
                            logo={EarthCamLogo}
                            logoAlt="EarthCam Logo"
                            company="EarthCam"
                            title="Junior Developer"
                            date="Oct 2025 - Oct 2026"
                        >
                            <ul className="exp-desc">
                                <li>Developed and maintained new RESTful APIs to support new features and improve backend–frontend integration.</li>
                                <li>Built interactive frontend components with Laravel Blade and TypeScript, enhancing UI consistency and UX alignment.</li>
                                <li>Optimized database queries and application logic, boosting backend performance and response speed.</li>
                            </ul>
                        </ExperienceCard>

                        <ExperienceCard
                            logo={BroadridgeLogo}
                            logoAlt="Broadridge Logo"
                            company="Broadridge"
                            title="Software Quality Assurance Intern"
                            date="Jun 2024 - Aug 2024"
                        >
                            <ul className="exp-desc">
                                <li>Automated test cases using Java, Selenium, Serenity, Cucumber and Gherkin in an Agile environment.</li>
                                <li>Reduced test case errors by 70% by triaging failures and debugging issues within a Java Spring Boot codebase.</li>
                                <li>Optimized data pipeline supporting thousands of user test cases, improving scalability and reliability using Maven, JIRA, and Xray.</li>
                            </ul>
                        </ExperienceCard>

                        <ExperienceCard
                            logo={HarmonLogo}
                            logoAlt="Harmon Logo"
                            company="Harmon Face Values"
                            title="Supply Chain Analyst & Engineer"
                            date="Jun 2022 - Aug 2022"
                        >
                            <ul className="exp-desc">
                                <li>Analyzed warehouse data using IBM Cognos to assess productivity and identify areas of improvement.</li>
                                <li>Processed 5,000+ daily records to construct KPIs for multiple store branches.</li>
                                <li>Monitored warehouse operations and proposed actionable data-driven insights during weekly meetings.</li>
                            </ul>
                        </ExperienceCard>
                    </>
                )}

                {tab === "certifications" && (
                    <>
                        <ExperienceCard
                            logo={AWSLogo}
                            logoAlt="Amazon Web Services Logo"
                            company="Amazon Web Services"
                            title="Certified Solutions Architect Associate"
                            date="October 2026"
                        >
                            <Image src={SolutionsArchitectBadge} className="badge-img" alt="AWS Solutions Architect Logo" />
                        </ExperienceCard>

                        <ExperienceCard
                            logo={AWSLogo}
                            logoAlt="Amazon Web Services Logo"
                            company="Amazon Web Services"
                            title="Certified Cloud Practitioner"
                            date="July 2026"
                        >
                            <Image src={CloudPractitionerBadge} className="badge-img" alt="AWS Cloud Practitioner Logo" />
                        </ExperienceCard>
                    </>
                )}

                {tab === "education" && (
                    <>
                        <ExperienceCard
                            logo={NJITLogo}
                            logoAlt="New Jersey Institute of Technology Logo"
                            company="New Jersey Institute of Technology"
                            title="B.S. in Computer Science"
                            date="May 2025"
                        >
                            <ul className="exp-desc">
                                <li>Graduated Magna Cum Laude with a 3.7 GPA</li>
                                <li>Awarded Dean&#39;s List Honors eight times for consistent academic excellence</li>
                                <li>2nd Place Senior Capstone under RDE Systems for developing a Medication Adherence Web App</li>
                            </ul>
                        </ExperienceCard>
                    </>
                )}
            </div>
        </section>
    );
}
