
import { GoogleGenAI, Type } from "@google/genai";
import { AnalysisResult } from "../types";

// Initialize Gemini Client
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const analyzeBrandPresence = async (
  brandName: string,
  websiteUrl: string,
  industry: string,
  competitorsStr: string,
  description: string
): Promise<AnalysisResult> => {
  
  const competitors = competitorsStr.split(',').map(s => s.trim()).filter(Boolean);
  
  const prompt = `
    Act as a Generative Engine Optimization (GEO) Expert. 
    I need you to audit the brand "${brandName}" which operates in the "${industry}" industry.
    Website: ${websiteUrl}
    Description: ${description}
    Competitors: ${competitors.join(', ')}

    Your task is to simulate how a Large Language Model (like yourself) perceives this brand compared to competitors and provide a plan to rank higher.

    1. **Simulation**: Simulate 4 distinct, high-intent user queries.
    2. **Analysis**: Analyze responses for brand mentions, sentiment, and rank.
    3. **Comparison**: Compare visibility against competitors.
    4. **Gap Analysis**: Score the brand (0-100) vs Industry Average on 5 Pillars: "Content Depth", "Technical SEO", "Brand Authority", "Community Signals", "User Sentiment".
    5. **Roadmap**: Create a Strategic Roadmap for the 6 GEO pillars.
    6. **Tactical Assets**: Generate blog ideas, social posts, directory lists, and community strategies.
    7. **3-Month Makeover Plan**: Create a strict month-by-month, week-by-week plan to go from "Invisible" to "Ranked".
       - **Month 1**: Foundation & Listings (Directories, Technical).
       - **Month 2**: Content Authority (Blogs, LinkedIn).
       - **Month 3**: Community & Reach (Guest Posts, Reddit/Quora).
       - For each week, define a specific task. For 'Blog' or 'LinkedIn' tasks, provide enough context in 'actionableContext' to write the post.

    Output JSON strictly matching the schema.
  `;

  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          brandName: { type: Type.STRING },
          industry: { type: Type.STRING },
          overallVisibilityScore: { type: Type.NUMBER },
          shareOfVoice: { type: Type.NUMBER },
          summary: { type: Type.STRING },
          queries: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                query: { type: Type.STRING },
                llmResponseSummary: { type: Type.STRING },
                brandMentioned: { type: Type.BOOLEAN },
                sentiment: { type: Type.STRING, enum: ["Positive", "Neutral", "Negative", "Not Mentioned"] },
                rankPosition: { type: Type.NUMBER }
              },
              required: ["query", "llmResponseSummary", "brandMentioned", "sentiment", "rankPosition"]
            }
          },
          competitors: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                visibilityScore: { type: Type.NUMBER },
                sentimentScore: { type: Type.NUMBER }
              },
              required: ["name", "visibilityScore", "sentimentScore"]
            }
          },
          pillarScores: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                criteria: { type: Type.STRING },
                brandScore: { type: Type.NUMBER },
                industryAvg: { type: Type.NUMBER },
                explanation: { type: Type.STRING }
              },
              required: ["criteria", "brandScore", "industryAvg", "explanation"]
            }
          },
          recommendations: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                category: { type: Type.STRING, enum: ["Content", "Technical", "Authority", "Data"] },
                title: { type: Type.STRING },
                description: { type: Type.STRING },
                impact: { type: Type.STRING, enum: ["High", "Medium", "Low"] }
              },
              required: ["category", "title", "description", "impact"]
            }
          },
          roadmap: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                pillar: { 
                  type: Type.STRING, 
                  enum: [
                    "LLM Content Optimization", 
                    "AI Citation Building", 
                    "AI Chat Platform Ranking", 
                    "Knowledge Graph Enhancement", 
                    "SGE Optimization", 
                    "Strategic Community Seeding"
                  ] 
                },
                specificAction: { type: Type.STRING }
              },
              required: ["pillar", "specificAction"]
            }
          },
          makeoverPlan: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                month: { type: Type.NUMBER },
                theme: { type: Type.STRING },
                tasks: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      week: { type: Type.NUMBER },
                      taskType: { type: Type.STRING, enum: ['Blog', 'Guest_Post', 'Directory_Submission', 'LinkedIn_Strategy', 'Community_Reply'] },
                      title: { type: Type.STRING },
                      description: { type: Type.STRING },
                      actionableContext: { type: Type.STRING, description: "Context or prompt data to generate this specific item." }
                    },
                    required: ["week", "taskType", "title", "description", "actionableContext"]
                  }
                }
              },
              required: ["month", "theme", "tasks"]
            }
          },
          contentStrategy: {
            type: Type.OBJECT,
            properties: {
              blogs: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    type: { type: Type.STRING, enum: ["Owned", "Guest"] },
                    title: { type: Type.STRING },
                    targetKeywords: { type: Type.ARRAY, items: { type: Type.STRING } },
                    outline: { type: Type.ARRAY, items: { type: Type.STRING } }
                  },
                  required: ["type", "title", "targetKeywords", "outline"]
                }
              },
              socialPosts: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    platform: { type: Type.STRING, enum: ["LinkedIn_Company", "LinkedIn_Personal"] },
                    content: { type: Type.STRING }
                  },
                  required: ["platform", "content"]
                }
              },
              directories: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    name: { type: Type.STRING },
                    url: { type: Type.STRING },
                    authority: { type: Type.STRING, description: "High/Medium or Domain Rating estimate" }
                  },
                  required: ["name", "url", "authority"]
                }
              },
              communityStrategies: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    platform: { type: Type.STRING, enum: ["Reddit", "Quora"] },
                    strategy: { type: Type.STRING }
                  },
                  required: ["platform", "strategy"]
                }
              }
            },
            required: ["blogs", "socialPosts", "directories", "communityStrategies"]
          }
        },
        required: ["brandName", "overallVisibilityScore", "queries", "recommendations", "competitors", "pillarScores", "summary", "shareOfVoice", "roadmap", "contentStrategy", "makeoverPlan"]
      }
    }
  });

  if (!response.text) {
    throw new Error("No response from Gemini");
  }

  return JSON.parse(response.text) as AnalysisResult;
};

export const generateMarketingContent = async (
  platform: 'Blog' | 'LinkedIn' | 'Strategy',
  topic: string,
  tone: string,
  brandName: string,
  industry: string,
  brandContext: string,
  outline?: string[]
): Promise<{ content: string; relatedTopics: string[] }> => {
  
  let prompt = `
    Act as a Senior Content Strategist and Copywriter for the brand "${brandName}" in the "${industry}" industry.
    Brand Context: ${brandContext}

    TASK: Write a ${platform} piece.
    TOPIC: ${topic}
    TONE: ${tone}
  `;

  if (platform === 'Blog') {
    prompt += `
    
    Format: Markdown.
    Structure:
    1. SEO-optimized H1 Title.
    2. Engaging Introduction (hook the reader).
    3. Body paragraphs using H2 subheaders.
    4. Conclusion with a Call to Action.
    5. Use bullet points where appropriate for readability.
    
    ${outline && outline.length > 0 ? `Follow this outline strictly:\n- ${outline.join('\n- ')}` : 'Create a logical structure optimized for SEO and LLM readability.'}
    `;
  } else if (platform === 'Strategy') {
    prompt += `
    Format: Comprehensive Professional Markdown Report.
    Objective: Create a comprehensive "LLM Ranking Master Plan" to achieve the goal: "${topic}".
    
    Structure:
    1. **Executive Strategy**: High-level approach to winning visibility for this specific topic/goal.
    2. **Content Cluster**: List 5 specific, high-value article titles to write, with brief 1-sentence briefs for each.
    3. **Technical Signals**: 3 key technical or schema changes needed to support this goal.
    4. **Authority Plan**: 3 specific platforms, directories, or communities to seed this content.
    5. **Immediate Action**: The single most important thing to do today.
    `;
  } else {
    // LinkedIn
    prompt += `
    
    Format: Plain text with emojis if appropriate for the tone.
    Structure:
    1. Hook (first line must grab attention).
    2. Value-add body (short paragraphs, easy to scan).
    3. Engagement closing (ask a question).
    4. Relevant hashtags at the bottom.
    `;
  }

  // Shared instruction for JSON output
  prompt += `
    Output JSON format with two fields:
    1. 'content': The full post/plan content as requested above.
    2. 'relatedTopics': An array of 3 specific, catchy titles (for Blog/Social) or next steps (for Strategy) that are semantically related to the generated content.
  `;

  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          content: { type: Type.STRING },
          relatedTopics: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
          }
        },
        required: ["content", "relatedTopics"]
      }
    }
  });

  if (response.text) {
    try {
      const data = JSON.parse(response.text);
      return {
        content: data.content,
        relatedTopics: data.relatedTopics || []
      };
    } catch (e) {
      console.error("Error parsing JSON response", e);
      return { content: response.text, relatedTopics: [] };
    }
  }

  return { content: "Failed to generate content.", relatedTopics: [] };
};
