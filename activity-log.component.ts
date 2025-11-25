import { Component, OnInit, Output, EventEmitter } from '@angular/core';
import { UntypedFormControl, UntypedFormGroup } from '@angular/forms';
import { Router } from '@angular/router';
import moment from 'moment';
import { finalize } from 'rxjs';
import { ServiceProvider } from 'src/app/service-provider/service-provider';
import { AppStorage } from 'src/app/shared/app-storage';
import { EventBusService } from 'src/app/shared/event-bus.service';
import { SidenavService } from 'src/app/shared/sidenav-service.service';

@Component({
  selector: 'app-activity-log',
  templateUrl: './activity-log.component.html',
  styleUrls: ['./activity-log.component.scss']
})
export class ActivityLogComponent implements OnInit {
  public onSideNavChange: boolean = true;
  public onRightSideNavChange: boolean = true;
  public isLoading: boolean = false;
  hideHeader: boolean = false
  value:any=[]
  PageNo: number = 0;
  itemsValue: number = 10;
  message: any;
  isclearall:boolean = false;
  totalElements: any;
  totalNotificaationCount:number = 0;
  @Output() totalNotification = new EventEmitter();
  @Output() closeNotification = new EventEmitter();
  logId:any=[]
  dateFormats: any;
  searchForm: UntypedFormGroup;
  numberOfElements: any;
  constructor(private _sidenavService: SidenavService, private router: Router, private _eventBus: EventBusService,private serviceProvider: ServiceProvider) {
      this._sidenavService.sideNavState$.subscribe((res) => {
      this.onSideNavChange = res;
    });

  }


  ngOnInit(): void {
    this.searchFormControl();
    this._eventBus.scrollChange.subscribe(status => {
      if(!status) {
        this.hideHeader = false
      }
      if(!!status) {
        this.hideHeader = true
        setTimeout(() => {
          this.hideHeader = false
        }, 100);
      }
      
    })
    this.totalNotificationcount();
    this.activityWorklog();
    this.dateFormats = !!AppStorage.getItem('dateFormat') ? AppStorage.getItem('dateFormat') : 'dd-MM-yyyy';
  }
  searchFormControl() {
    this.searchForm = new UntypedFormGroup({
      searchData: new UntypedFormControl(''),
    });
  }
  ngAfterViewInit() {
  }

  closed() {
    this.closeNotification.emit();
  }
clearList(){
  this.isclearall = true;
  let projectId = AppStorage.getItem('projectId');
  let userId = AppStorage.getItem('userId');
    this.serviceProvider.clearAllNotification(projectId, userId, this.isclearall).pipe(
      finalize(() => {
        this.isLoading = false;
      })
    ).subscribe(
      (result) => {
       this.isclearall = true;
       this.value = [];
       this.totalElements = [];
       this.totalNotification.emit(this.totalNotificaationCount);
       this.totalNotificationcount();

      },
      (error) => {
      }
    );
} 
  removeThis(data) {
    let userId = AppStorage.getItem('userId');
    this.serviceProvider.clearNotification(data, userId).pipe(
      finalize(() => {
        this.isLoading = false;
      })
    ).subscribe(
      (result) => {
        this.activityWorklog();
        this.totalNotificationcount();
        
      }
    );
  } 
  pageEvent(){
    this.itemsValue = this.itemsValue + this.itemsValue;
    this.activityWorklog();
  }
  openTicketInTab(event: any, item: any) {
    if(item?.type ==="TICKET_HISTORY" || item?.type ==="SUBTASK_HISTORY"){
      let url = this.router['location']._locationStrategy['_platformLocation'].location.origin;
  
    url = url + `/test/edit-issue?ticketId=${item.fieldValueName}`
    window.location.href = url;
}
    else if(item?.type === "TESTCASE_HISTORY"){
      let url = `${this.router['location']._locationStrategy['_platformLocation'].location.origin}/test/testcase-step/${item.fieldValueId}?selectedTestcase=0&totalItems=62`;
window.location.href = url;
  }
  else if (item?.type === "GHERKIN_TESTSET_HISTORY") {
    let url = `${this.router['location']._locationStrategy['_platformLocation'].location.origin}/test/testexecute?id=${item.fieldValueId}}?&type=GHERKIN`;
    window.location.href = url;
  }
  
  else if (item?.type === "GHERKIN_TESTCASE_HISTORY") {
    let url = `${this.router['location']._locationStrategy['_platformLocation'].location.origin}/test/add-gherkin-testcase/${item.fieldValueId}`;
    window.location.href = url;
  }
  else if (item?.type === "TESTSET_HISTORY") {
    let url = `${this.router['location']._locationStrategy['_platformLocation'].location.origin}/test/testexecute?id=${item.fieldValueId}?&type=MANUAL`;
    window.location.href = url;
  }
}
  goToEditIssue(item:any) {    
    if(item?.type ==="TICKET_HISTORY" || item?.type ==="SUBTASK_HISTORY"){
      localStorage.setItem('previousPage', 'HOME');
      let url = `${this.router['location']._locationStrategy['_platformLocation'].location.origin}/test/edit-issue?ticketId=${item.fieldValueName}`;
      window.location.href = url;
    }
    else if(item?.type === "TESTCASE_HISTORY"){
      let url = `${this.router['location']._locationStrategy['_platformLocation'].location.origin}/test/testcase-step/${item.fieldValueId}?selectedTestcase=0&totalItems=62`;
      window.location.href = url;
    }
    else if (item?.type === "GHERKIN_TESTSET_HISTORY") {
      let url = `${this.router['location']._locationStrategy['_platformLocation'].location.origin}/test/testexecute?id=${item.fieldValueId}?&type=GHERKIN`;
      window.location.href = url;
    }
    else if (item?.type === "GHERKIN_TESTCASE_HISTORY") {
      let url = `${this.router['location']._locationStrategy['_platformLocation'].location.origin}/test/add-gherkin-testcase/${item.fieldValueId}`;
      window.location.href = url;
    }
    else if (item?.type === "TESTSET_HISTORY") {
      let url = `${this.router['location']._locationStrategy['_platformLocation'].location.origin}/test/testexecute?id=${item.fieldValueId}?&type=MANUAL`;
      window.location.href = url;
    }
  }
  activityWorklog(){
    this.isLoading = true;
    let projectId = AppStorage.getItem('projectId');
    let userId = AppStorage.getItem('userId');
    let search = !!this.searchForm.get("searchData").value ? this.searchForm.get("searchData").value.trim() :'';
    this.serviceProvider.getList('/activity-log/search-notification?pid=' + projectId +'&uid='+ userId +'&search='+ search +'&pg='+ this.PageNo +'&count='+ this.itemsValue).pipe(
      finalize(() => {
        this.isLoading = false;
        })
    ).subscribe(
      (result) => {
      this.value = result.content;
      this.totalElements = result.totalElements;
      this.numberOfElements = result.numberOfElements;
      this.logId = this.value.map(obj=>obj.id)
      },
      (err) => {
      }
    );
  }
  totalNotificationcount(){
    let projectId = AppStorage.getItem('projectId');
    let userId = AppStorage.getItem('userId');
    this.serviceProvider.getList('/activity-log/get-totalcount-notifications?pid=' + projectId +'&uid='+ userId).subscribe(
      (result) => {
          this.totalNotificaationCount = result
          this.totalNotification.emit(this.totalNotificaationCount);
                  },
      (err) => {
      }
    );
  }
  chageDateFormet(data: any) {
    let time = moment(new Date(data)).format('hh:mm A');
    return time;
  }
  getShortName(fullName) {
    return fullName.split(' ').map(n => n[0]).join('');
  }
  }
