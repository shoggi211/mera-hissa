# Made-up companies, people and addresses, drawn like the lists companies publish.
import pymupdf, random, json, sys
out=sys.argv[1]; random.seed(7)
F='Anil Meena Rakesh Kavita Suresh Lata Vijay Pushpa Mahesh Usha Dinesh Kiran Prakash Rekha Ashok Nirmala Harish Geeta Naresh Asha'.split(); L='Verma Iyer Patil Nair Gupta Joshi Reddy Das Mehta Rao Kulkarni Bose Pillai Yadav Shah'.split()
T=[('Lake Road, Nagpur','440001'),('Station Road, Kanpur','208001'),('Temple Street, Madurai','625001'),('Hill Road, Shimla','171001'),('Mill Road, Surat','395003'),('Park Street, Kolkata','700016')]
C=[('Himgiri Textiles',212,147,'14 Laxmi Road, Pune','411001'),('Kaveri Steel Tubes',168,93,'8 Gandhi Nagar, Jaipur','302015'),('Sahyadri Paints',240,201,'3 Civil Lines, Lucknow','226001'),('Malwa Cement Works',131,58,'27 Beach Road, Chennai','600004'),('Narmada Paper Mills',188,122,'5 Sector 9, Chandigarh','160009')]
for k,(c,n,at,addr,pin) in enumerate(C):
    d=pymupdf.open(); names=[]
    for p in range(1,n+1):
        g=d.new_page(width=842,height=595); g.insert_text((40,30),f'{c} Limited (made-up sample): unpaid dividend, 2025-26',fontsize=11)
        for j,h in enumerate(['Folio','Name of shareholder','Address','PIN code','Amount']): g.insert_text(([40,120,320,560,680][j],52),h,fontsize=9)
        for r in range(30):
            y=70+r*17; me=p==at and r==11
            nm='SUNITA SHARMA' if me else f'{random.choice(F)} {random.choice(F)} {random.choice(L)}'.upper(); a,pn=(addr,pin) if me else random.choice(T)
            for x,t in zip([40,120,320,560,680],[f'MF{random.randint(10000,99999)}',nm,a if me else f'{random.randint(1,99)} {a}',pn,f'{random.randint(40,4000)}.00']): g.insert_text((x,y),t,fontsize=9)
            if me: names.append({'n':nm,'p':p})
    d.save(f'{out}/list{k}.pdf',deflate=True)
    json.dump({'id':f'demo{k}','company':c,'title':'Unpaid dividend list, 2026','source':f'http://127.0.0.1:4100/list{k}.pdf','year':2026,'names':names},open(f'{out}/demo{k}.json','w'))
print('lists made')
