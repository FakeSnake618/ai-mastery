import pptxgen from 'pptxgenjs';

// Types for PPT content structure
export interface PPTSlide {
  type: 'title' | 'bullets' | 'two-column' | 'image';
  title: string;
  subtitle?: string;
  content?: string[];
  leftContent?: string[];
  rightContent?: string[];
  image?: string;
  imageCaption?: string;
}

export interface PPTConfig {
  title: string;
  author?: string;
  slides: PPTSlide[];
  theme: 'professional' | 'creative' | 'minimal';
}

// Theme color definitions - consistent with project theme
const THEME_COLORS = {
  professional: {
    primary: '7C3AED',      // #7c3aed
    secondary: 'F59E0B',    // #f59e0b
    background: 'FFFFFF',   // white
    text: '1F2937',         // gray-800
    textLight: '6B7280',    // gray-500
    accent: '10B981',       // green
  },
  creative: {
    primary: '8B5CF6',      // violet-500
    secondary: 'EC4899',    // pink-500
    background: 'FAFAFA',   // gray-50
    text: '1F2937',
    textLight: '6B7280',
    accent: 'F59E0B',
  },
  minimal: {
    primary: '374151',      // gray-700
    secondary: '7C3AED',
    background: 'FFFFFF',
    text: '1F2937',
    textLight: '9CA3AF',    // gray-400
    accent: '7C3AED',
  },
};

// Font settings
const FONTS = {
  title: { fontFace: 'Microsoft YaHei', fontSize: 36, bold: true },
  subtitle: { fontFace: 'Microsoft YaHei', fontSize: 20 },
  body: { fontFace: 'Microsoft YaHei', fontSize: 18 },
  small: { fontFace: 'Microsoft YaHei', fontSize: 14 },
};

/**
 * Creates a title slide
 */
function createTitleSlide(
  pptx: pptxgen,
  slide: PPTSlide,
  colors: typeof THEME_COLORS.professional,
  masterSlide?: string
): void {
  const pptSlide = masterSlide
    ? pptx.addSlide({ masterName: masterSlide })
    : pptx.addSlide();

  // Add gradient background shape
  pptSlide.addShape(pptx.ShapeType.rect, {
    x: 0,
    y: 0,
    w: '100%',
    h: '100%',
    fill: {
      type: 'solid',
      color: colors.background,
    },
  });

  // Add accent bar at top
  pptSlide.addShape(pptx.ShapeType.rect, {
    x: 0,
    y: 0,
    w: '100%',
    h: 0.1,
    fill: { type: 'solid', color: colors.primary },
  });

  // Add title
  pptSlide.addText(slide.title, {
    x: 0.5,
    y: '35%',
    w: '90%',
    h: 1.5,
    align: 'center',
    valign: 'middle',
    color: colors.primary,
    ...FONTS.title,
    fontSize: 44,
  });

  // Add subtitle if present
  if (slide.subtitle) {
    pptSlide.addText(slide.subtitle, {
      x: 0.5,
      y: '55%',
      w: '90%',
      h: 0.8,
      align: 'center',
      valign: 'top',
      color: colors.textLight,
      ...FONTS.subtitle,
    });
  }

  // Add decorative element at bottom
  pptSlide.addShape(pptx.ShapeType.rect, {
    x: '45%',
    y: '75%',
    w: '10%',
    h: 0.05,
    fill: { type: 'solid', color: colors.secondary },
  });
}

/**
 * Creates a bullet points slide
 */
function createBulletsSlide(
  pptx: pptxgen,
  slide: PPTSlide,
  colors: typeof THEME_COLORS.professional,
  masterSlide?: string
): void {
  const pptSlide = masterSlide
    ? pptx.addSlide({ masterName: masterSlide })
    : pptx.addSlide();

  // Add title bar
  pptSlide.addShape(pptx.ShapeType.rect, {
    x: 0,
    y: 0,
    w: '100%',
    h: 1.2,
    fill: { type: 'solid', color: colors.primary },
  });

  // Add title
  pptSlide.addText(slide.title, {
    x: 0.5,
    y: 0.3,
    w: '90%',
    h: 0.6,
    align: 'left',
    valign: 'middle',
    color: 'FFFFFF',
    ...FONTS.title,
    fontSize: 28,
  });

  // Add bullet points
  if (slide.content && slide.content.length > 0) {
    const bulletItems = slide.content.map((item, index) => ({
      text: item,
      options: {
        bullet: { type: 'bullet' as const, color: colors.secondary },
        color: colors.text,
        ...FONTS.body,
        paraSpaceAfter: 12,
        indentLevel: 0,
      },
    }));

    pptSlide.addText(bulletItems, {
      x: 0.8,
      y: 1.6,
      w: '85%',
      h: '70%',
      valign: 'top',
    });
  }

  // Add page number indicator at bottom
  pptSlide.addShape(pptx.ShapeType.rect, {
    x: 0,
    y: 7.2,
    w: '100%',
    h: 0.05,
    fill: { type: 'solid', color: colors.primary },
  });
}

/**
 * Creates a two-column slide
 */
function createTwoColumnSlide(
  pptx: pptxgen,
  slide: PPTSlide,
  colors: typeof THEME_COLORS.professional,
  masterSlide?: string
): void {
  const pptSlide = masterSlide
    ? pptx.addSlide({ masterName: masterSlide })
    : pptx.addSlide();

  // Add title bar
  pptSlide.addShape(pptx.ShapeType.rect, {
    x: 0,
    y: 0,
    w: '100%',
    h: 1.2,
    fill: { type: 'solid', color: colors.primary },
  });

  // Add title
  pptSlide.addText(slide.title, {
    x: 0.5,
    y: 0.3,
    w: '90%',
    h: 0.6,
    align: 'left',
    valign: 'middle',
    color: 'FFFFFF',
    ...FONTS.title,
    fontSize: 28,
  });

  // Left column header
  pptSlide.addShape(pptx.ShapeType.rect, {
    x: 0.5,
    y: 1.5,
    w: 4,
    h: 0.5,
    fill: { type: 'solid', color: colors.secondary },
  });

  pptSlide.addText('Key Points', {
    x: 0.5,
    y: 1.5,
    w: 4,
    h: 0.5,
    align: 'center',
    valign: 'middle',
    color: 'FFFFFF',
    ...FONTS.body,
    bold: true,
  });

  // Left column content
  if (slide.leftContent && slide.leftContent.length > 0) {
    const leftItems = slide.leftContent.map((item) => ({
      text: item,
      options: {
        bullet: { type: 'bullet' as const, color: colors.primary },
        color: colors.text,
        ...FONTS.body,
        paraSpaceAfter: 10,
      },
    }));

    pptSlide.addText(leftItems, {
      x: 0.5,
      y: 2.2,
      w: 4,
      h: 4,
      valign: 'top',
    });
  }

  // Right column header
  pptSlide.addShape(pptx.ShapeType.rect, {
    x: 5,
    y: 1.5,
    w: 4,
    h: 0.5,
    fill: { type: 'solid', color: colors.accent },
  });

  pptSlide.addText('Details', {
    x: 5,
    y: 1.5,
    w: 4,
    h: 0.5,
    align: 'center',
    valign: 'middle',
    color: 'FFFFFF',
    ...FONTS.body,
    bold: true,
  });

  // Right column content
  if (slide.rightContent && slide.rightContent.length > 0) {
    const rightItems = slide.rightContent.map((item) => ({
      text: item,
      options: {
        bullet: { type: 'bullet' as const, color: colors.accent },
        color: colors.text,
        ...FONTS.body,
        paraSpaceAfter: 10,
      },
    }));

    pptSlide.addText(rightItems, {
      x: 5,
      y: 2.2,
      w: 4,
      h: 4,
      valign: 'top',
    });
  }

  // Divider line
  pptSlide.addShape(pptx.ShapeType.line, {
    x: 4.75,
    y: 1.5,
    w: 0,
    h: 5,
    line: { color: 'E5E7EB', width: 1, dashType: 'dash' },
  });
}

/**
 * Creates an image with text slide
 */
function createImageSlide(
  pptx: pptxgen,
  slide: PPTSlide,
  colors: typeof THEME_COLORS.professional,
  masterSlide?: string
): void {
  const pptSlide = masterSlide
    ? pptx.addSlide({ masterName: masterSlide })
    : pptx.addSlide();

  // Add title bar
  pptSlide.addShape(pptx.ShapeType.rect, {
    x: 0,
    y: 0,
    w: '100%',
    h: 1.2,
    fill: { type: 'solid', color: colors.primary },
  });

  // Add title
  pptSlide.addText(slide.title, {
    x: 0.5,
    y: 0.3,
    w: '90%',
    h: 0.6,
    align: 'left',
    valign: 'middle',
    color: 'FFFFFF',
    ...FONTS.title,
    fontSize: 28,
  });

  // Add image if URL provided
  if (slide.image) {
    try {
      pptSlide.addImage({
        path: slide.image,
        x: 0.5,
        y: 1.5,
        w: 4.5,
        h: 4.5,
        sizing: { type: 'contain', w: 4.5, h: 4.5 },
      });
    } catch (error) {
      // If image fails, add placeholder
      pptSlide.addShape(pptx.ShapeType.rect, {
        x: 0.5,
        y: 1.5,
        w: 4.5,
        h: 4.5,
        fill: { type: 'solid', color: 'F3F4F6' },
        line: { color: 'E5E7EB', width: 1 },
      });
      pptSlide.addText('Image Placeholder', {
        x: 0.5,
        y: 3.5,
        w: 4.5,
        h: 0.5,
        align: 'center',
        color: colors.textLight,
        ...FONTS.small,
      });
    }

    // Add image caption
    if (slide.imageCaption) {
      pptSlide.addText(slide.imageCaption, {
        x: 0.5,
        y: 6.2,
        w: 4.5,
        h: 0.4,
        align: 'center',
        color: colors.textLight,
        ...FONTS.small,
        italic: true,
      });
    }
  }

  // Add text content on the right
  if (slide.content && slide.content.length > 0) {
    const textItems = slide.content.map((item) => ({
      text: item,
      options: {
        bullet: { type: 'bullet' as const, color: colors.secondary },
        color: colors.text,
        ...FONTS.body,
        paraSpaceAfter: 12,
      },
    }));

    pptSlide.addText(textItems, {
      x: 5.2,
      y: 1.5,
      w: 4.3,
      h: 5,
      valign: 'top',
    });
  }
}

/**
 * Main function to generate PPT from config
 */
export async function generatePPT(config: PPTConfig): Promise<Blob> {
  const pptx = new pptxgen();

  // Set presentation properties
  pptx.author = config.author || 'AI Mastery';
  pptx.title = config.title;
  pptx.subject = 'Generated Presentation';
  pptx.company = 'AI Mastery';

  // Define slide size (16:9 widescreen)
  pptx.defineLayout({ name: 'CUSTOM', width: 10, height: 7.25 });
  pptx.layout = 'CUSTOM';

  // Get theme colors
  const colors = THEME_COLORS[config.theme] || THEME_COLORS.professional;

  // Create master slide for consistent styling
  pptx.defineSlideMaster({
    title: 'CONTENT_SLIDE',
    background: { color: colors.background },
    objects: [
      // Footer
      {
        text: {
          text: config.title,
          options: {
            x: 0.5,
            y: 7.0,
            w: 4,
            h: 0.25,
            color: colors.textLight,
            fontSize: 10,
            fontFace: 'Microsoft YaHei',
          },
        },
      },
    ],
  });

  // Process each slide
  for (const slide of config.slides) {
    switch (slide.type) {
      case 'title':
        createTitleSlide(pptx, slide, colors);
        break;
      case 'bullets':
        createBulletsSlide(pptx, slide, colors, 'CONTENT_SLIDE');
        break;
      case 'two-column':
        createTwoColumnSlide(pptx, slide, colors, 'CONTENT_SLIDE');
        break;
      case 'image':
        createImageSlide(pptx, slide, colors, 'CONTENT_SLIDE');
        break;
      default:
        createBulletsSlide(pptx, slide, colors, 'CONTENT_SLIDE');
    }
  }

  // Generate the PPT file as a Blob
  const pptxBlob = await pptx.write({ outputType: 'blob' });
  return pptxBlob as Blob;
}

/**
 * Generate PPT and trigger download (browser-side)
 */
export async function downloadPPT(config: PPTConfig, filename?: string): Promise<void> {
  const blob = await generatePPT(config);
  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.href = url;
  link.download = filename || `${config.title.replace(/\s+/g, '_')}.pptx`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  // Clean up the URL
  URL.revokeObjectURL(url);
}

/**
 * Generate sample PPT for demo
 */
export function generateSamplePPT(topic: string): PPTConfig {
  return {
    title: topic,
    author: 'AI Mastery',
    theme: 'professional',
    slides: [
      {
        type: 'title',
        title: topic,
        subtitle: 'Generated by AI Mastery',
      },
      {
        type: 'bullets',
        title: 'Key Concepts',
        content: [
          'Understanding the fundamentals',
          'Best practices and patterns',
          'Common pitfalls to avoid',
          'Practical applications',
        ],
      },
      {
        type: 'two-column',
        title: 'Comparison',
        leftContent: [
          'Traditional approach',
          'Manual processes',
          'Limited scalability',
          'Higher maintenance',
        ],
        rightContent: [
          'Modern solution',
          'Automated workflows',
          'Highly scalable',
          'Lower total cost',
        ],
      },
      {
        type: 'bullets',
        title: 'Summary',
        content: [
          'Key takeaway 1: Understanding the basics',
          'Key takeaway 2: Implementation strategies',
          'Key takeaway 3: Next steps',
        ],
      },
    ],
  };
}

/**
 * Create PPT config from AI-generated content
 */
export function createPPTFromAIContent(
  topic: string,
  aiContent: {
    title?: string;
    sections: Array<{
      heading: string;
      points: string[];
    }>;
  }
): PPTConfig {
  const slides: PPTSlide[] = [
    {
      type: 'title',
      title: aiContent.title || topic,
      subtitle: 'Generated by AI Mastery',
    },
  ];

  // Convert each section to a slide
  for (const section of aiContent.sections) {
    if (section.points.length <= 4) {
      slides.push({
        type: 'bullets',
        title: section.heading,
        content: section.points,
      });
    } else {
      // Split into two columns if too many points
      const midpoint = Math.ceil(section.points.length / 2);
      slides.push({
        type: 'two-column',
        title: section.heading,
        leftContent: section.points.slice(0, midpoint),
        rightContent: section.points.slice(midpoint),
      });
    }
  }

  return {
    title: aiContent.title || topic,
    author: 'AI Mastery',
    theme: 'professional',
    slides,
  };
}

export default {
  generatePPT,
  downloadPPT,
  generateSamplePPT,
  createPPTFromAIContent,
};
