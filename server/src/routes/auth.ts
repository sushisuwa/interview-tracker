import { Router } from 'express';
import { pool } from '../db';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';

const router = Router();

router.post("/register", async (req, res) => {
    console.log("Request body:", req.body);

    const {email, password} = req.body;

    if (!email || !password )
        return res.status(400).json({ error: "Email and password are required" });

    try {
        const hashedPassword = await bcrypt.hash(password, 10);

        const result = await pool.query(
            "INSERT INTO public.users (email, password) VALUES ($1, $2) RETURNING id, email, created_at",
            [email, hashedPassword]
        );

        const user = result.rows[0];
        const token = jwt.sign({ id: user.id, email: user.email }, process.env.JWT_SECRET!, {
            expiresIn: "1h",
        });

        res.json({ user, token});
    } catch (error:any) {
        if(error.code === "23505"){
            return res.status(400).json({ error: "Email already exists"});
        }
        console.error(error);
        res.status(500).json({error: "Server Error"});
    }
});

router.post("/login", async (req, res) => {
    const { email, password } = req.body;
  
    if (!email || !password) {
      return res.status(400).json({ error: "Email and password are required" });
    }
  
    try {
      const result = await pool.query(
        "SELECT id, email, password, created_at FROM public.users WHERE email = $1",
        [email]
      );
  
      const user = result.rows[0];
  
      if (!user) {
        return res.status(401).json({ error: "Invalid email or password" });
      }
  
      const passwordMatches = await bcrypt.compare(password, user.password);
  
      if (!passwordMatches) {
        return res.status(401).json({ error: "Invalid email or password" });
      }
  
      const token = jwt.sign({ id: user.id, email: user.email }, process.env.JWT_SECRET as string, {
        expiresIn: "7d",
      });
  
      // Don't return the password hash
      res.json({
        user: { id: user.id, email: user.email, created_at: user.created_at },
        token,
      });
    } catch (error) {
      console.error("LOGIN ERROR:", error);
      res.status(500).json({ error: "Server Error" });
    }
  });

export default router;