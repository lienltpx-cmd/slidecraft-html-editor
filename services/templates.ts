export interface SlideTemplate {
  id: string;
  name: string;
  thumbnail: string; // CSS color or gradient
  content: string;
}

export const TEMPLATES: SlideTemplate[] = [
  {
    id: 'minimal',
    name: 'Minimal Clean',
    thumbnail: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)',
    content: `
      <div style="font-family: 'Helvetica Neue', sans-serif; padding: 40px; max-width: 1000px; margin: 0 auto; color: #333;">
        <h1 style="font-size: 3.5rem; font-weight: 800; color: #1a1a1a; margin-bottom: 20px; line-height: 1.1;">
          The Future of <span style="color: #2563eb;">Digital Design</span>
        </h1>
        <hr style="border: none; border-top: 4px solid #2563eb; width: 80px; margin: 30px 0;">
        <p style="font-size: 1.5rem; line-height: 1.6; color: #555;">
          Less is more. A minimalist approach focuses on the essential content, removing distractions to highlight what truly matters.
        </p>
        <div style="margin-top: 60px; display: flex; gap: 40px;">
          <div style="flex: 1;">
            <h3 style="font-size: 1.25rem; font-weight: 700; margin-bottom: 10px;">Clarity</h3>
            <p style="font-size: 1rem; color: #666;">Clear communication through negative space.</p>
          </div>
          <div style="flex: 1;">
            <h3 style="font-size: 1.25rem; font-weight: 700; margin-bottom: 10px;">Impact</h3>
            <p style="font-size: 1rem; color: #666;">Strong typography creates visual hierarchy.</p>
          </div>
        </div>
      </div>
    `
  },
  {
    id: 'corporate',
    name: 'Corporate Blue',
    thumbnail: 'linear-gradient(to right, #243949 0%, #517fa4 100%)',
    content: `
      <div style="font-family: Arial, sans-serif; background-color: white; padding: 50px; border-left: 20px solid #1e3a8a;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 40px;">
          <div style="font-size: 0.9rem; text-transform: uppercase; letter-spacing: 2px; color: #64748b;">Q4 Report</div>
          <div style="font-weight: bold; color: #1e3a8a;">COMPANY INC.</div>
        </div>
        
        <h1 style="font-size: 3rem; color: #0f172a; margin-bottom: 30px;">Strategic Growth Initiatives</h1>
        
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 40px;">
          <div style="background: #f8fafc; padding: 30px; border-radius: 8px;">
            <h2 style="font-size: 1.5rem; color: #1e3a8a; margin-top: 0;">Market Expansion</h2>
            <ul style="padding-left: 20px; line-height: 1.8; font-size: 1.1rem; color: #334155;">
              <li>Enter emerging Asian markets</li>
              <li>Develop strategic partnerships</li>
              <li>Increase market share by 15%</li>
            </ul>
          </div>
          <div style="background: #f8fafc; padding: 30px; border-radius: 8px;">
            <h2 style="font-size: 1.5rem; color: #1e3a8a; margin-top: 0;">Product Innovation</h2>
            <p style="font-size: 1.1rem; line-height: 1.6; color: #334155;">
              Accelerating our R&D pipeline to deliver next-generation solutions for enterprise clients.
            </p>
          </div>
        </div>
      </div>
    `
  },
  {
    id: 'creative',
    name: 'Creative Vibrant',
    thumbnail: 'linear-gradient(to top, #fbc2eb 0%, #a6c1ee 100%)',
    content: `
      <div style="font-family: 'Verdana', sans-serif; padding: 40px; background: linear-gradient(135deg, #fff0f0 0%, #f0f4ff 100%); border-radius: 20px;">
        <div style="text-align: center; padding: 40px 0;">
          <span style="background: #ff6b6b; color: white; padding: 5px 15px; border-radius: 50px; font-size: 0.9rem; font-weight: bold;">NEW IDEA</span>
          <h1 style="font-size: 4rem; margin: 20px 0; background: linear-gradient(45deg, #ff6b6b, #4ecdc4); -webkit-background-clip: text; -webkit-text-fill-color: transparent; font-weight: 900;">
            Think Outside<br>The Box
          </h1>
          <p style="font-size: 1.25rem; color: #555; max-width: 600px; margin: 0 auto;">
            Creativity is seeing what everyone else has seen, and thinking what no one else has thought.
          </p>
        </div>
        
        <div style="display: flex; justify-content: center; gap: 20px; margin-top: 40px;">
           <div style="width: 150px; height: 150px; background: white; border-radius: 20px; box-shadow: 0 10px 20px rgba(0,0,0,0.05); display: flex; align-items: center; justify-content: center; font-weight: bold; color: #ff6b6b; font-size: 1.2rem;">Bold</div>
           <div style="width: 150px; height: 150px; background: white; border-radius: 20px; box-shadow: 0 10px 20px rgba(0,0,0,0.05); display: flex; align-items: center; justify-content: center; font-weight: bold; color: #4ecdc4; font-size: 1.2rem;">Fresh</div>
           <div style="width: 150px; height: 150px; background: white; border-radius: 20px; box-shadow: 0 10px 20px rgba(0,0,0,0.05); display: flex; align-items: center; justify-content: center; font-weight: bold; color: #ffe66d; font-size: 1.2rem;">Fun</div>
        </div>
      </div>
    `
  }
];