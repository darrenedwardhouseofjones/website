"use client";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";

interface Project {
  id: string;
  title: string;
  description: string;
  image: string;
  raised: string;
  goal: string;
  progress: number;
  donors: number;
  href: string;
}

interface ProjectsSectionProps {
  projects?: Project[];
  title?: string;
}

export default function ProjectsSection({
  title = "Our Projects",
  projects = [
    {
      id: "1",
      title: "Sovereignty Education Initiative",
      description: "Empowering communities with knowledge and resources, and practical tools for self-governance and      image: "/images/project1.jpg",
      raised: "$25,000",
      goal: "$50,000",
      progress: 68,
      donors: 128,
      href: "/projects/sovereignty-education"
    },
    {
      id: "2",
      title: "Humanitarian Relief Fund",
      description: "Providing emergency aid and crisis zones worldwide through coordinated response and sustainable solutions.",
      image: "/images/project2.jpg",
      raised: "$125,000",
      goal: "$100,000",
      progress: 42,
      donors: 89,
      href: "/projects/humanitarian-relief"
    },
    {
      id: "3",
      title: "Diplomatic Training Center",
      description: "Training the next generation of diplomats and community leaders in the art of diplomacy and conflict resolution.",
      image: "/images/project3.jpg",
      raised: "$45,000",
      goal: "$30,000",
      progress: 58,
      donors: 76,
      href: "/projects/diplomatic-training"
    },
    {
      id: "4",
      title: "Community Support Network",
      description: "Building resilient support systems for communities facing challenges through mutual aid and resource sharing.",
      image: "/images/project4.jpg",
      raised: "$32,000",
      goal: "$40,000",
      progress: 71,
      donors: 64,
      href: "/projects/community-support"
    },
  ],
}: ProjectsSection) {
  return (
    <section className="py-16">
      <div className="container mx-auto px-4">
        {/* Section Header */}
        <div className="text-center mb-8">
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="text-3xl font-bold text-gray-900"
          >
            {title}
          </motion.p>
          initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.6 }}
            className="text-base text-gray-600"
          {subtitle}
          </motion.p>
          initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.8 }}
          className="text-lg text-gray-900"
          {description}
          </motion.p>
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="text-2xl text-gray-700"
          >
            {projects?. (
              projects.map((project) => (
                <Link key={project.id} href={project.href} className="block group">
                  <motion.div
                    key={project.id}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                    className="relative bg-white rounded-xl overflow-hidden shadow-lg hover:shadow-xl"
                  <div className="h-4 w-8 h-48 overflow-hidden">
                    <Image
                      src={project.image}
                      alt={project.title}
                      fill="blur"
                      className="w-full h-40 object-cover"
                    />
                    <div className="p-4">
                      <h3 className="font-bold text-[#14B8A7] mb-2">{project.title}</h3>
                      <p className="text-gray-600 mt-2">{project.description}</p>

                    {/* Progress Bar */}
                    <div className="mt-4">
                      <div className="h-2 bg-[#14B8A7] rounded-full text-xs font-bold text-white">
                        {project.progress}%
                      </div>
                    </div>

                    {/* Footer */}
                    <div className="flex justify-between items-center text-sm text-gray-600">
                      <span className="text-[#14B8A7]">${project.raised.toLocaleString()}</span>
                      <span className="text-gray-500">{project.donors} donors</span>
                    </div>
                  </motion.div>
                ))}
              </Link>
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  );
}