import NextAuth from 'next-auth';
import {authOptions,configured} from '../../../lib/auth-options';
export default function handler(req,res){if(!configured()){res.setHeader('Cache-Control','no-store');return res.status(503).json({error:'GOOGLE_OAUTH_NOT_CONFIGURED'})}return NextAuth(req,res,authOptions)}
