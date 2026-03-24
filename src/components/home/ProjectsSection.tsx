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
  subtitle?: string;
}

const defaultProjects: Project[] = [
  {
    id: "1",
    title: "Sovereignty Education Initiative",
    description:
      "Empowering communities with knowledge, resources, and practical tools for self-governance",
    image: "/images/project1.jpg",
    raised: "25,000",
    goal: "50,000",
    progress: 66,
    donors: 128,
    href: "/projects/sovereignty-education",
  },
  {
    id: "2",
    title: "Humanitarian Relief Fund",
    description:
      "Providing emergency aid and crisis zones worldwide through coordinated response and sustainable solutions.",
    image: "/images/project2.jpg",
    raised: "125,000",
    goal: "100,000",
    progress: 42,
    donors: 89,
    href: "/projects/humanitarian-relief",
  },
  {
    id: "3",
    title: "Diplomatic Training Center",
    description:
      "Training the next generation of diplomats and community leaders in the art of diplomacy and conflict resolution.",
    image: "/images/project3.jpg",
    raised: "45,000",
    goal: "30,000",
    progress: 58,
    donors: 76,
    href: "/projects/diplomatic-training",
  },
  {
    id: "4",
    title: "Community Support Network",
    description:
      "Building resilient support systems for communities facing challenges through mutual aid and resource sharing.",
    image: "/images/project4.jpg",
    raised: "32,000",
    goal: "40,000",
    progress: 71,
    donors: 64,
    href: "/projects/community-support",
  },
];

export default function ProjectsSection({
  projects = defaultProjects,
  title = "Featured Projects",
  subtitle = "Support our initiatives and make a real impact",
}: ProjectsSectionProps) {
  return (
    <section className="py-16 bg-white">
      <div className="container mx-auto px-4">
        {/* Section Header */}
        <div className="text-center mb-12">
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-3xl md:text-4xl font-bold text-gray-900 mb-4"
          >
            {title}
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-lg text-gray-600 max-w-2xl mx-auto"
          >
            {subtitle}
          </motion.p>
        </div>

        {/* Projects Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {projects.map((project, index) => (
            <motion.div
              key={project.id}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
            >
              <Link href={project.href} className="block group">
                <div className="bg-white rounded-xl overflow-hidden shadow-lg hover:shadow-xl transition-shadow border border-gray-100">
                  {/* Project Image */}
                  <div className="relative h-48 overflow-hidden">
                    <Image
                      src={project.image}
                      alt={project.title}
                      fill
                      sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 25vw"
                      className="object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>

                  {/* Project Content */}
                  <div className="p-5">
                    <h3 className="font-bold text-lg text-[#14B8A7] mb-2 group-hover:text-[#0D9485] transition-colors">
                      {project.title}
                    </h3>
                    <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                      {project.description}
                    </p>

                    {/* Progress Bar */}
                    <div className="mb-3">
                      <div className="flex justify-between text-sm mb-1">
                        <span className="text-[#14B8A7] font-semibold">
                          ${project.raised}
                        </span>
                        <span className="text-gray-500">
                          of ${project.goal}
                        </span>
                      </div>
                      <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-[#14B8A7] rounded-full transition-all duration-300"
                          style={{ width: `${project.progress}%` }}
                        />
                      </div>
                    </div>

                    {/* Footer */}
                    <div className="flex justify-between items-center text-sm text-gray-500">
                      <span className="font-medium">{project.progress}% funded</span>
                      <span>{project.donors} donors</span>
                    </div>
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>

        {/* View All Button */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="text-center mt-10"
        >
          <Link
            href="/projects"
            className="inline-flex items-center px-8 py-3 rounded-lg font-semibold text-white bg-[#14B8A7] hover:bg-[#0D9485] transition-colors"
          >
            View All Projects
          </Link>
        </motion.div>
      </div>
    </section>
  );
}
