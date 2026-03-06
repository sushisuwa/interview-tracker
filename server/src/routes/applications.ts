import { Router } from 'express';
import { pool } from '../db';
import { requireAuth, AuthRequest } from '../middleware/auth';

const router = Router();

const allowedStatuses = new Set([
  "applied",
  "interviewing",
  "offer",
  "rejected",
  "ghosted",
]);

//create application
router.post("/", requireAuth, async (req: AuthRequest, res) => {
    const { company, role, status, applied_date, notes } = req.body;

    if (!company || !role) {
      return res.status(400).json({ error: "company and role are required" });
    }
    
    if (status && !allowedStatuses.has(status)) {
      return res.status(400).json({ error: "Invalid status" });
    }
    
    try{
        const result = await pool.query(
            'INSERT INTO public.applications (user_id, company, role, status, applied_date, notes) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *',
            [req.user!.id, company, role, status, applied_date, notes]
        );
        
        res.json(result.rows[0]);
    }catch (error){
        console.error("CREATE APPLICATION ERROR:", error);
        res.status(500).json({ error: "Server Error"});
    }
});

//get applications from user
router.get("/", requireAuth, async (req: AuthRequest, res) => {
    const status = typeof req.query.status === "string" ? req.query.status : undefined;
    const q = typeof req.query.q === "string" ? req.query.q : undefined;

    const limit = req.query.limit ? Number(req.query.limit) : 20;
    const offset = req.query.offset ? Number(req.query.offset) : 0;

    try {
      const params: any[] = [req.user!.id];
      let where = "WHERE user_id = $1";

      if(status){
        params.push(status);
        where += ` AND status = $${params.length}`;
      }

      if(q){
        params.push(`%${q}%`);
        const idx = params.length;
        where += ` AND (company ILIKE $${idx} OR role ILIKE $${idx})`;
      }

      params.push(limit);
      const limitIdx = params.length;
      params.push(offset);
      const offsetIdx = params.length;

      const result = await pool.query(
        `SELECT * FROM public.applications 
        ${where} 
        ORDER BY created_at DESC 
        LIMIT $${limitIdx} OFFSET $${offsetIdx}`,
        params
      );

      res.json(result.rows);
    } catch (error) {
      console.error("GET APPLICATIONS ERROR:", error);
      res.status(500).json({ error: "Server Error" });
    }
  });

  router.get("/stats", requireAuth, async (req: AuthRequest, res) => {
    try {
      const byStatus = await pool.query(
        `SELECT status, COUNT(*)::int as count
         FROM public.applications
         WHERE user_id = $1
         GROUP BY status
         ORDER BY count DESC`,
        [req.user!.id]
      );
  
      const total = await pool.query(
        `SELECT COUNT(*)::int as total
         FROM public.applications
         WHERE user_id = $1`,
        [req.user!.id]
      );
  
      res.json({
        total: total.rows[0].total,
        byStatus: byStatus.rows,
      });
    } catch (error) {
      console.error("STATS ERROR:", error);
      res.status(500).json({ error: "Server Error" });
    }
  });

  router.get("/:id", requireAuth, async (req: AuthRequest, res) => {
    try {
      const result = await pool.query(
        `SELECT * FROM public.applications
         WHERE id = $1 AND user_id = $2`,
        [req.params.id, req.user!.id]
      );
  
      if (result.rows.length === 0) {
        return res.status(404).json({ error: "Application not found" });
      }
  
      res.json(result.rows[0]);
    } catch (error) {
      console.error("GET APPLICATION ERROR:", error);
      res.status(500).json({ error: "Server Error" });
    }
  });

  router.patch("/:id/status", requireAuth, async (req: AuthRequest, res) => {
    const { status } = req.body;
  
    if (!status || !allowedStatuses.has(status)) {
      return res.status(400).json({ error: "Invalid status" });
    }
  
    try {
      const result = await pool.query(
        `UPDATE public.applications
         SET status = $1
         WHERE id = $2 AND user_id = $3
         RETURNING *`,
        [status, req.params.id, req.user!.id]
      );
  
      if (result.rows.length === 0) {
        return res.status(404).json({ error: "Application not found" });
      }
  
      res.json(result.rows[0]);
    } catch (error) {
      console.error("PATCH STATUS ERROR:", error);
      res.status(500).json({ error: "Server Error" });
    }
  });
  
 //delete application
  router.delete("/:id", requireAuth, async (req: AuthRequest, res) => {
    try {
      await pool.query(
        "DELETE FROM public.applications WHERE id = $1 AND user_id = $2",
        [req.params.id, req.user!.id]
      );
  
      res.json({ message: "Application deleted" });
    } catch (error) {
      console.error("DELETE APPLICATION ERROR:", error);
      res.status(500).json({ error: "Server Error" });
    }
  });

  //update application
  router.put("/:id", requireAuth, async (req: AuthRequest, res) => {
    const { company, role, status, applied_date, notes } = req.body;
  
    if (!company || !role) {
      return res.status(400).json({ error: "company and role are required" });
    }
    
    if (status && !allowedStatuses.has(status)) {
      return res.status(400).json({ error: "Invalid status" });
    }

    try {
      const result = await pool.query(
        `UPDATE public.applications
         SET company = $1,
             role = $2,
             status = $3,
             applied_date = $4,
             notes = $5
         WHERE id = $6 AND user_id = $7
         RETURNING *`,
        [company, role, status, applied_date, notes, req.params.id, req.user!.id]
      );
  
      if (result.rows.length === 0) {
        return res.status(404).json({ error: "Application not found" });
      }
  
      res.json(result.rows[0]);
    } catch (error) {
      console.error("UPDATE APPLICATION ERROR:", error);
      res.status(500).json({ error: "Server Error" });
    }
  });

  export default router;