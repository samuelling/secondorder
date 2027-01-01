# here.py : where things are on this computer. Set CHROME to pick a browser, SO_URL if the page is served from somewhere else
import os, shutil, tempfile
REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TMP = tempfile.gettempdir()
URL = os.environ.get('SO_URL', 'http://127.0.0.1:8123/secondorder').rstrip('/')
def tmp(name): return os.path.join(TMP, name)
def chrome():
    exe = os.environ.get('CHROME') or shutil.which('google-chrome') or shutil.which('google-chrome-stable') or shutil.which('chromium')
    return {'executable_path': exe} if exe else {'channel': 'chrome'}  # on a Mac or Windows, Playwright knows where Chrome lives
