# ═══════════════════════════════════════════
# THREAT CHECK (AI + Intent + VirusTotal)
# ═══════════════════════════════════════════

@app.route('/threat/check', methods=['POST', 'OPTIONS'])
def threat_check():
    """Full threat analysis: AI + intent + domain intelligence + VirusTotal"""
    if request.method == 'OPTIONS':
        return '', 204
    
    client_ip = request.remote_addr or 'unknown'
    if is_rate_limited(client_ip):
        return jsonify({
            "msg": "Rate limit exceeded",
            "prediction": "unknown",
            "malicious": False,
            "rate_limited": True
        }), 429
    
    data = request.get_json()
    if not data:
        return jsonify({"msg": "Missing JSON body"}), 400
    
    url = data.get('url')
    signals = data.get('signals', {}) or {}
    
    if not url:
        return jsonify({"msg": "Missing URL"}), 400
    
    now = time()
    cache_key = url
    if cache_key in THREAT_CACHE:
        cached = THREAT_CACHE[cache_key]
        if now - cached['timestamp'] < CACHE_TTL:
            return jsonify(cached['data']), 200
    
    try:
        # ═══ LAYER 1: AI Model ═══
        ai_result = predict(url)
        
        # ═══ LAYER 2: Intent Analysis (Fast Mode) ═══
        # We skip WHOIS here to prevent timeouts, relying on VT and AI.
        try:
            import concurrent.futures
            with concurrent.futures.ThreadPoolExecutor() as executor:
                future = executor.submit(analyze_url, url, signals)
                intent_result = future.result(timeout=2.0) # Strict 2-second timeout
        except Exception as e:
            print(f"Skipping WHOIS/Intent analysis: {e}")
            intent_result = {
                'verdict': 'benign',
                'intent': {'type': 'unknown', 'risk_level': 'low', 'reasons': []},
                'domain_analysis': {'age_days': None, 'flags': []},
                'explanation': {'what_it_does': 'Unknown', 'why_suspicious': [], 'risk_level': 'low'}
            }
        
        # ═══ LAYER 3: VirusTotal ═══
        vt_result = vt_lookup(url)
        
        # ═══ MERGE ═══
        intent_verdict = intent_result['verdict']
        intent_risk = intent_result['intent']['risk_level']
        intent_type = intent_result['intent']['type']
        
        # Start with AI
        if ai_result['prediction'] == 'malicious':
            final_prediction = 'malicious'
            final_confidence = ai_result['confidence']
            malicious = True
        else:
            final_prediction = 'benign'
            final_confidence = ai_result['confidence']
            malicious = False
        
        # Override with Intent
        if intent_verdict == 'malicious' or intent_risk == 'critical':
            final_prediction = 'malicious'
            final_confidence = max(final_confidence, 0.85)
            malicious = True
        elif intent_verdict == 'suspicious' or intent_risk in ('high', 'medium'):
            final_prediction = 'malicious'
            final_confidence = max(final_confidence, 0.70)
            malicious = True
        
        # Override with VirusTotal
        if vt_result.get('available'):
            vt_verdict = vt_result.get('verdict', 'unknown')
            
            if vt_verdict == 'malicious':
                final_prediction = 'malicious'
                final_confidence = max(final_confidence, 0.95)
                malicious = True
            elif vt_verdict == 'suspicious':
                final_prediction = 'malicious'
                final_confidence = max(final_confidence, 0.80)
                malicious = True
                if intent_type in ('unknown', 'AI-Detected Threat') and vt_result.get('categories'):
                    ignore_cats = ('computersandsoftware', 'information technology')
                    vt_cats = [c for c in vt_result['categories'].values() if c.lower() not in ignore_cats]
                    if vt_cats:
                        intent_result['intent']['type'] = f"VirusTotal Flagged: {vt_cats[0]}"
                        intent_result['intent']['risk_level'] = 'high'
                        intent_result['explanation']['what_it_does'] = f"VirusTotal detected: {vt_cats[0]}"
        
        # Build category if still unknown
        if malicious and (intent_result['intent']['type'] == 'unknown' or intent_result['intent']['risk_level'] == 'low'):
            category = categorize_threat(url)
            intent_result['intent']['type'] = category['type']
            intent_result['intent']['risk_level'] = category['risk']
            intent_result['intent']['reasons'] = list(intent_result['intent'].get('reasons', [])) + [category['reason']]
            intent_result['explanation']['what_it_does'] = category['what_it_does']
            intent_result['explanation']['why_suspicious'] = list(intent_result['explanation'].get('why_suspicious', [])) + [category['reason']]
            intent_result['explanation']['risk_level'] = category['risk']
        
        if malicious:
            intent_result['verdict'] = 'malicious'
            if intent_result.get('risk_score', 0) < 6:
                intent_result['risk_score'] = 6
        
        vt_summary = None
        if vt_result.get('available'):
            vt_summary = {
                'verdict': vt_result.get('verdict', 'unknown'),
                'malicious': vt_result.get('malicious', 0),
                'suspicious': vt_result.get('suspicious', 0),
                'harmless': vt_result.get('harmless', 0),
                'undetected': vt_result.get('undetected', 0),
                'total_engines': vt_result.get('total_engines', 0),
                'reputation': vt_result.get('reputation', 0),
                'flagged_by': vt_result.get('flagged_by', []),
                'categories': vt_result.get('categories', {}),
                'vt_link': vt_result.get('vt_link', ''),
            }
        
        combined = {
            "url": url,
            "prediction": final_prediction,
            "confidence": final_confidence,
            "malicious": malicious,
            "ai_prediction": ai_result['prediction'],
            "ai_confidence": ai_result['confidence'],
            "detection_method": ai_result.get('detection_method'),
            "threat_type": intent_result['intent']['type'] if malicious else None,
            "verdict": intent_result['verdict'],
            "risk_score": intent_result['risk_score'],
            "intent": intent_result['intent'],
            "domain_analysis": intent_result['domain_analysis'],
            "explanation": intent_result['explanation'],
            "virustotal": vt_summary,
        }
        
        THREAT_CACHE[cache_key] = {'data': combined, 'timestamp': now}
        return jsonify(combined), 200
    except Exception as e:
        import traceback
        traceback.print_exc()
        return jsonify({"msg": str(e), "prediction": "unknown", "malicious": False}), 500
