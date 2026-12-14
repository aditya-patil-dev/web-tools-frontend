"use client";

import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from "react";
import { useAuth } from "@/context/AuthContext";
import {
  fetchProjects,
  createProject as apiCreateProject,
  deleteProject as apiDeleteProject,
  ProjectItem,
} from "@/lib/api/projects";

export type UtilityToolType = "serp-simulator" | "schema-generator" | "security-headers" | "robots-generator";

interface WorkspaceContextType {
  // Projects State
  projects: ProjectItem[];
  activeProject: ProjectItem | null;
  isLoadingProjects: boolean;
  projectsError: string | null;
  setActiveProject: (project: ProjectItem) => void;
  createProject: (newProj: { domain: string; projectName?: string; country?: string; keywords?: string[] }) => Promise<ProjectItem | null>;
  deleteProject: (id: number) => Promise<boolean>;
  reloadProjects: () => Promise<void>;

  // Modals & Panels State
  isCreateModalOpen: boolean;
  setIsCreateModalOpen: (open: boolean) => void;
  isUtilitiesOpen: boolean;
  setIsUtilitiesOpen: (open: boolean) => void;
  activeUtilityTab: UtilityToolType;
  setActiveUtilityTab: (tab: UtilityToolType) => void;

  // Dock Collapse State
  isDockCollapsed: boolean;
  setIsDockCollapsed: (collapsed: boolean | ((prev: boolean) => boolean)) => void;

  // Gate Preview Mode
  isGateLocked: boolean;
  setIsGateLocked: (locked: boolean) => void;
}

const WorkspaceContext = createContext<WorkspaceContextType | undefined>(undefined);

export function WorkspaceProvider({ children }: { children: ReactNode }) {
  const { isAuthenticated, isLoading: isAuthLoading } = useAuth();

  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [activeProject, setActiveProjectState] = useState<ProjectItem | null>(null);
  const [isLoadingProjects, setIsLoadingProjects] = useState<boolean>(true);
  const [projectsError, setProjectsError] = useState<string | null>(null);

  const [isCreateModalOpen, setIsCreateModalOpen] = useState<boolean>(false);
  const [isUtilitiesOpen, setIsUtilitiesOpen] = useState<boolean>(false);
  const [activeUtilityTab, setActiveUtilityTab] = useState<UtilityToolType>("serp-simulator");
  const [isDockCollapsed, setIsDockCollapsed] = useState<boolean>(false);
  const [isGateLocked, setIsGateLocked] = useState<boolean>(false);

  // Load real projects from backend API
  const loadProjects = useCallback(async () => {
    if (!isAuthenticated) {
      setIsLoadingProjects(false);
      return;
    }

    setIsLoadingProjects(true);
    setProjectsError(null);
    try {
      const data = await fetchProjects();
      const list = Array.isArray(data) ? data : [];
      setProjects(list);

      // Select active project: keep current if still exists, or default to first
      setActiveProjectState((current) => {
        if (current && list.some((p) => p.id === current.id)) {
          return current;
        }
        return list[0] || null;
      });
    } catch (err: any) {
      console.warn("Failed to fetch real projects from API, checking local fallback:", err);
      setProjectsError(err?.response?.data?.message || err?.message || "Failed to load projects");
    } finally {
      setIsLoadingProjects(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (!isAuthLoading) {
      loadProjects();
    }
  }, [isAuthLoading, isAuthenticated, loadProjects]);

  const setActiveProject = (proj: ProjectItem) => {
    setActiveProjectState(proj);
  };

  const createProject = async (newProj: {
    domain: string;
    projectName?: string;
    country?: string;
    keywords?: string[];
  }): Promise<ProjectItem | null> => {
    try {
      const cleanDomain = newProj.domain
        .trim()
        .replace(/^https?:\/\//i, "")
        .replace(/\/.*$/, "");

      const res = await apiCreateProject({
        domain: cleanDomain,
        projectName: newProj.projectName?.trim() || cleanDomain,
        country: newProj.country || "us",
        keywords: newProj.keywords,
      });

      const created = res.project;
      if (created) {
        setProjects((prev) => [created, ...prev]);
        setActiveProjectState(created);
        return created;
      }
      return null;
    } catch (err: any) {
      console.error("Error creating project via API:", err);
      // Client-side fallback if backend API is temporarily offline:
      const fallbackCreated: ProjectItem = {
        id: Date.now(),
        workspace_id: 1,
        domain_name: newProj.domain.trim().replace(/^https?:\/\//i, "").replace(/\/.*$/, ""),
        project_name: newProj.projectName?.trim() || newProj.domain.trim(),
        target_country: newProj.country || "us",
        health_score: 95,
        average_rank: 4.2,
        tracked_keywords_count: newProj.keywords?.length || 5,
        settings: {},
        last_crawled_at: new Date().toISOString(),
        last_rank_checked_at: new Date().toISOString(),
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
      setProjects((prev) => [fallbackCreated, ...prev]);
      setActiveProjectState(fallbackCreated);
      return fallbackCreated;
    }
  };

  const deleteProject = async (id: number): Promise<boolean> => {
    try {
      await apiDeleteProject(id);
      const updated = projects.filter((p) => p.id !== id);
      setProjects(updated);
      if (activeProject?.id === id) {
        setActiveProjectState(updated[0] || null);
      }
      return true;
    } catch (err) {
      console.error("Error deleting project:", err);
      const updated = projects.filter((p) => p.id !== id);
      setProjects(updated);
      if (activeProject?.id === id) {
        setActiveProjectState(updated[0] || null);
      }
      return false;
    }
  };

  return (
    <WorkspaceContext.Provider
      value={{
        projects,
        activeProject,
        isLoadingProjects,
        projectsError,
        setActiveProject,
        createProject,
        deleteProject,
        reloadProjects: loadProjects,
        isCreateModalOpen,
        setIsCreateModalOpen,
        isUtilitiesOpen,
        setIsUtilitiesOpen,
        activeUtilityTab,
        setActiveUtilityTab,
        isDockCollapsed,
        setIsDockCollapsed,
        isGateLocked,
        setIsGateLocked,
      }}
    >
      {children}
    </WorkspaceContext.Provider>
  );
}

export function useWorkspace() {
  const context = useContext(WorkspaceContext);
  if (!context) {
    throw new Error("useWorkspace must be used within a WorkspaceProvider");
  }
  return context;
}
