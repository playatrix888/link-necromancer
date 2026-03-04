#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const { program } = require('commander');
const chalk = require('chalk');
const fetch = require('node-fetch');

program
  .name('link-necro')
  .description('Auto-heals dead URLs in markdown using the Wayback Machine')
  .argument('<file>', 'Markdown file to process')
  .action(async (file) => {
    const filePath = path.resolve(process.cwd(), file);
    if (!fs.existsSync(filePath)) {
      console.error(chalk.red(`File not found: ${filePath}`));
      process.exit(1);
    }

    console.log(chalk.blue(`Scanning ${file} for URLs...`));
    let content = fs.readFileSync(filePath, 'utf-8');
    
    // Regex to find URLs in markdown like [text](url)
    const mdLinkRegex = /\[([^\]]+)\]\((https?:\/\/[^\)]+)\)/g;
    const matches = [...content.matchAll(mdLinkRegex)];
    
    if (matches.length === 0) {
      console.log(chalk.yellow('No URLs found in the file.'));
      return;
    }
    
    console.log(chalk.blue(`Found ${matches.length} links. Testing them...`));
    
    let hasChanges = false;
    
    for (const match of matches) {
      const fullMatch = match[0];
      const linkText = match[1];
      const url = match[2];
      
      // Skip if it's already an archive URL
      if (url.includes('web.archive.org')) {
        continue;
      }
      
      try {
        const response = await fetch(url, { method: 'HEAD', timeout: 5000 });
        if (!response.ok) {
          console.log(chalk.yellow(`Dead link detected: ${url} (Status: ${response.status})`));
          console.log(chalk.cyan(`Querying Wayback Machine for ${url}...`));
          
          const archiveApiUrl = `http://archive.org/wayback/available?url=${encodeURIComponent(url)}`;
          const archiveRes = await fetch(archiveApiUrl);
          const archiveData = await archiveRes.json();
          
          if (archiveData.archived_snapshots && archiveData.archived_snapshots.closest && archiveData.archived_snapshots.closest.available) {
            const archiveUrl = archiveData.archived_snapshots.closest.url;
            console.log(chalk.green(`Found snapshot: ${archiveUrl}`));
            
            // Replace the URL in the content
            const newLink = `[${linkText}](${archiveUrl.replace(/^http:/, 'https:')})`;
            content = content.replace(fullMatch, newLink);
            hasChanges = true;
          } else {
            console.log(chalk.red(`No snapshot found for: ${url}`));
          }
        } else {
          console.log(chalk.green(`Link is alive: ${url}`));
        }
      } catch (error) {
         console.log(chalk.yellow(`Error checking ${url}: ${error.message}`));
         console.log(chalk.cyan(`Querying Wayback Machine for ${url}...`));
         
         try {
           const archiveApiUrl = `http://archive.org/wayback/available?url=${encodeURIComponent(url)}`;
           const archiveRes = await fetch(archiveApiUrl);
           const archiveData = await archiveRes.json();
           
           if (archiveData.archived_snapshots && archiveData.archived_snapshots.closest && archiveData.archived_snapshots.closest.available) {
             const archiveUrl = archiveData.archived_snapshots.closest.url;
             console.log(chalk.green(`Found snapshot: ${archiveUrl}`));
             
             // Replace the URL in the content
             const newLink = `[${linkText}](${archiveUrl.replace(/^http:/, 'https:')})`;
             content = content.replace(fullMatch, newLink);
             hasChanges = true;
           } else {
             console.log(chalk.red(`No snapshot found for: ${url}`));
           }
         } catch (e) {
             console.log(chalk.red(`Failed to query Wayback Machine for ${url}`));
         }
      }
    }
    
    if (hasChanges) {
      fs.writeFileSync(filePath, content, 'utf-8');
      console.log(chalk.green(`\nSuccessfully healed dead links in ${file}!`));
    } else {
      console.log(chalk.green('\nNo dead links found or no snapshots available. File unchanged.'));
    }
  });

program.parse();