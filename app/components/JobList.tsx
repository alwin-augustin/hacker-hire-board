"use client";

import React, { useEffect, useState } from 'react';

interface Job {
    id: number;
    author: string;
    timestamp: string;
    description: string;
    position: string;
    company: { name: string };
    location: { city: string; country: string };
    offers_visa: boolean;
}

const JobList: React.FC = () => {
    const [jobs, setJobs] = useState<Job[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchJobs = async () => {
            try {
                const response = await fetch('/api/get_jobs');
                if (!response.ok) throw new Error('Failed to fetch jobs');
                const data = await response.json();
                setJobs(data);
            } catch (err) {
                const errorMessage = err instanceof Error ? err.message : 'Unknown error';
                setError(errorMessage);
            } finally {
                setLoading(false);
            }
        };

        fetchJobs();
    }, []);

    if (loading) return <div>Loading...</div>;
    if (error) return <div>Error: {error}</div>;

    return (
        <div className="job-list">
            {jobs.map((job) => (
                <div key={job.id} className="job-item">
                    <h3>{job.position} at {job.company.name}</h3>
                    <p>{job.description}</p>
                    <p>Location: {job.location.city}, {job.location.country}</p>
                    <p>Author: {job.author}</p>
                    <p>Visa Sponsorship: {job.offers_visa ? 'Yes' : 'No'}</p>
                </div>
            ))}
        </div>
    );
};

export default JobList;
