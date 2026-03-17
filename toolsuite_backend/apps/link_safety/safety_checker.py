import re
import requests
import whois
from urllib.parse import urlparse
from datetime import datetime
import time
import json

class LinkSafetyChecker:
    def __init__(self):
        self.suspicious_keywords = [
            'login', 'verify', 'account', 'banking', 'paypal', 'security',
            'update', 'confirm', 'password', 'credential', 'admin'
        ]
        
        self.suspicious_tlds = ['.tk', '.ml', '.ga', '.cf', '.xyz', '.top']
        
        self.trusted_domains = [
            'google.com', 'microsoft.com', 'apple.com', 'amazon.com',
            'github.com', 'stackoverflow.com', 'wikipedia.org'
        ]
    
    def check_url_safety(self, url):
        """
        Comprehensive URL safety analysis
        Returns: dict with safety analysis results
        """
        try:
            parsed_url = urlparse(url)
            domain = parsed_url.netloc.lower()
            
            analysis = {
                'url': url,
                'domain': domain,
                'has_ssl': self._check_ssl(url),
                'suspicious_keywords': self._check_suspicious_keywords(url),
                'suspicious_tld': self._check_suspicious_tld(domain),
                'domain_age': self._get_domain_age(domain),
                'redirect_chain': self._check_redirects(url),
                'ip_address': self._get_ip_info(domain),
                'risk_factors': [],
                'warnings': [],
                'recommendations': []
            }
            
            # Calculate risk score
            risk_score = self._calculate_risk_score(analysis)
            analysis['risk_score'] = risk_score
            analysis['safety_status'] = self._get_safety_status(risk_score)
            
            # Additional checks
            analysis.update(self._perform_additional_checks(url, domain))
            
            return analysis
            
        except Exception as e:
            return {
                'url': url,
                'error': str(e),
                'safety_status': 'unknown',
                'risk_score': 50,
                'risk_factors': ['Analysis failed'],
                'warnings': ['Unable to complete safety analysis']
            }
    
    def _check_ssl(self, url):
        """Check if URL uses HTTPS"""
        return url.startswith('https://')
    
    def _check_suspicious_keywords(self, url):
        """Check for suspicious keywords in URL"""
        found_keywords = []
        for keyword in self.suspicious_keywords:
            if keyword in url.lower():
                found_keywords.append(keyword)
        return found_keywords
    
    def _check_suspicious_tld(self, domain):
        """Check for suspicious top-level domains"""
        for tld in self.suspicious_tlds:
            if domain.endswith(tld):
                return True
        return False
    
    def _get_domain_age(self, domain):
        """Get domain registration age"""
        try:
            domain_info = whois.whois(domain)
            if domain_info.creation_date:
                if isinstance(domain_info.creation_date, list):
                    creation_date = domain_info.creation_date[0]
                else:
                    creation_date = domain_info.creation_date
                
                age_days = (datetime.now() - creation_date).days
                return max(0, age_days)
        except:
            pass
        return None
    
    def _check_redirects(self, url):
        """Check for redirect chains"""
        try:
            response = requests.get(url, timeout=5, allow_redirects=True)
            return len(response.history)  # Number of redirects
        except:
            return 0
    
    def _get_ip_info(self, domain):
        """Get IP information (simplified)"""
        try:
            import socket
            ip = socket.gethostbyname(domain)
            return ip
        except:
            return "Unknown"
    
    def _calculate_risk_score(self, analysis):
        """Calculate overall risk score (0-100)"""
        risk_score = 0
        
        # SSL check (30 points)
        if not analysis['has_ssl']:
            risk_score += 30
        
        # Suspicious keywords (20 points)
        risk_score += min(20, len(analysis['suspicious_keywords']) * 5)
        
        # Suspicious TLD (15 points)
        if analysis['suspicious_tld']:
            risk_score += 15
        
        # Domain age (20 points)
        if analysis['domain_age'] is not None:
            if analysis['domain_age'] < 30:  # Less than 30 days old
                risk_score += 20
            elif analysis['domain_age'] < 365:  # Less than 1 year
                risk_score += 10
        
        # Redirects (15 points)
        if analysis['redirect_chain'] > 2:
            risk_score += min(15, analysis['redirect_chain'] * 5)
        
        return min(100, risk_score)
    
    def _get_safety_status(self, risk_score):
        """Convert risk score to safety status"""
        if risk_score >= 70:
            return 'malicious'
        elif risk_score >= 40:
            return 'suspicious'
        elif risk_score >= 20:
            return 'unknown'
        else:
            return 'safe'
    
    def _perform_additional_checks(self, url, domain):
        """Perform additional safety checks"""
        additional_checks = {
            'is_phishing': False,
            'is_malware': False,
            'is_spam': False,
            'reputation_data': {}
        }
        
        # Phishing check (simplified)
        if any(keyword in url.lower() for keyword in ['login', 'verify', 'account']):
            if len(url.split('/')) > 4:  # Deep links more suspicious
                additional_checks['is_phishing'] = True
        
        # Check if domain is in trusted list
        if domain in self.trusted_domains:
            additional_checks['reputation_data']['trusted_domain'] = True
        
        return additional_checks